import Foundation
import DomainCore

public enum APIError: Error, LocalizedError, Sendable {
    case invalidResponse
    case rateLimited(retryAfterSec: Int, message: String)
    case serverError(status: Int, code: String, message: String)
    case decodingFailed(String)

    public var errorDescription: String? {
        switch self {
        case .invalidResponse:
            return "服务器返回了无效响应"
        case let .rateLimited(sec, message):
            return "\(message)（建议 \(sec) 秒后重试）"
        case let .serverError(_, _, message):
            return message
        case let .decodingFailed(detail):
            return "数据解析失败：\(detail)"
        }
    }
}

public struct FullSpeechResponsePayload: Codable, Sendable {
    public struct SpeechPayload: Codable, Sendable {
        public let speechId: String
        public let titleEn: String
        public let fullNoticeZh: String
        public let paragraphs: [SpeechPassageDTO]
        public let generatedAt: Int64
    }
    public let speech: SpeechPayload
}

private struct DailyQuoteResponseWrapper: Codable, Sendable {
    let quote: DailyQuoteDTO
}

private struct APIErrorPayload: Codable, Sendable {
    let error: String?
    let message: String?
}

public actor ExpressAPIClient {
    private var baseURL: URL
    private let session: URLSession

    public init(baseURL: URL = URL(string: "http://127.0.0.1:3000")!) {
        self.baseURL = baseURL
        let config = URLSessionConfiguration.default
        config.timeoutIntervalForRequest = 45
        config.waitsForConnectivity = false
        self.session = URLSession(configuration: config)
    }

    public func updateBaseURL(_ newURL: URL) {
        self.baseURL = newURL
    }

    public func checkHealth() async throws -> Bool {
        let url = baseURL.appending(path: "api/health")
        var request = URLRequest(url: url)
        request.timeoutInterval = 8
        let (data, response) = try await session.data(for: request)
        guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
            return false
        }
        if let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
           let ok = json["ok"] as? Bool {
            return ok
        }
        return false
    }

    public func fetchDailyQuote(
        date: String,
        theme: String,
        goal: String,
        foundationLevel: String = "some_foundation",
        previousQuote: String? = nil
    ) async throws -> DailyQuoteDTO {
        let url = baseURL.appending(path: "api/daily-quote")
        var body: [String: String] = [
            "date": date,
            "theme": theme,
            "goal": goal,
            "foundationLevel": foundationLevel,
        ]
        if let previousQuote, !previousQuote.isEmpty {
            body["previousQuote"] = previousQuote
        }

        let wrapper: DailyQuoteResponseWrapper = try await postJSON(url: url, payload: body, timeout: 12)
        return wrapper.quote
    }

    public func fetchFullSpeech(speechId: String) async throws -> FullSpeechResponsePayload.SpeechPayload {
        let url = baseURL.appending(path: "api/speech-full-text")
        let response: FullSpeechResponsePayload = try await postJSON(
            url: url,
            payload: ["speechId": speechId],
            timeout: 45
        )
        return response.speech
    }

    private func postJSON<RequestBody: Encodable, ResponseBody: Decodable>(
        url: URL,
        payload: RequestBody,
        timeout: TimeInterval
    ) async throws -> ResponseBody {
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.timeoutInterval = timeout
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(payload)

        let (data, response) = try await session.data(for: request)
        guard let http = response as? HTTPURLResponse else {
            throw APIError.invalidResponse
        }

        let decoder = JSONDecoder()
        if http.statusCode == 429 {
            let retryAfter = Int(http.value(forHTTPHeaderField: "Retry-After") ?? "60") ?? 60
            let msg = (try? decoder.decode(APIErrorPayload.self, from: data).message) ?? "请求过于频繁"
            throw APIError.rateLimited(retryAfterSec: retryAfter, message: msg)
        }

        guard (200...299).contains(http.statusCode) else {
            let errPayload = try? decoder.decode(APIErrorPayload.self, from: data)
            throw APIError.serverError(
                status: http.statusCode,
                code: errPayload?.error ?? "HTTP_\(http.statusCode)",
                message: errPayload?.message ?? "服务器错误 (\(http.statusCode))"
            )
        }

        do {
            return try decoder.decode(ResponseBody.self, from: data)
        } catch {
            throw APIError.decodingFailed(error.localizedDescription)
        }
    }
}
