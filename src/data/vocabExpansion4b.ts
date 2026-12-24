import { VocabTheme, VocabWord } from '../types';
import { enrichVocabWord } from './vocabEnrichment';

type CompactVocabTuple = [
  id: string,
  word: string,
  ipa: string,
  pos: string,
  meaning: string,
  theme: VocabTheme,
  emoji: string,
  example: string,
  exampleZh: string,
  example2: string,
  example2Zh: string,
  collocation: string,
  confusableTip: string,
];

function fromTuple(t: CompactVocabTuple): VocabWord {
  const [id, word, ipa, pos, meaning, theme, emoji, example, exampleZh, example2, example2Zh, collocation, confusableTip] = t;
  return {
    id, word, ipa, pos, meaning, theme, emoji,
    example, exampleZh, example2, example2Zh, collocation, confusableTip,
    ipaVerification: '待核验', levelVerification: '待核验',
  };
}

const ROWS_4B: CompactVocabTuple[] = [
  // A. 喷码设备与海外安装调试核心词汇 (60: 121-180)
  ['exp4_121', 'inkjet', '/ˈɪŋkdʒet/', 'n./adj.', '喷墨 / 喷码（设备）', '工作与学习', '🖨️', 'We are installing an inkjet printer.', '我们正在安装一台喷墨喷码机。', 'Continuous inkjet works on bottles.', '连续式喷码机适用于瓶身打码。', 'inkjet printer 喷码机', 'CIJ=连续式喷墨；TIJ=热发泡喷墨。'],
  ['exp4_122', 'printer', '/ˈprɪntər/', 'n.', '喷码机 / 打印机', '工作与学习', '🖨️', 'Restart the printer after saving.', '保存参数后重启喷码机。', 'Keep the printer away from dust.', '让喷码机尽量远离粉尘。', 'industrial printer 工业喷码机', '工厂现场简称 printer 或 unit。'],
  ['exp4_123', 'printhead', '/ˈprɪnthed/', 'n.', '喷头', '工作与学习', '🔩', 'Clean the printhead before shutdown.', '关机前清洁一下喷头。', 'Never bump the printhead bracket.', '千万别撞到喷头支架。', 'clean the printhead 清洗喷头', '海外售后最高频名词之一！'],
  ['exp4_124', 'nozzle', '/ˈnɑːzl/', 'n.', '喷嘴', '工作与学习', '💧', 'The nozzle might be slightly clogged.', '喷嘴可能有点轻微堵塞。', 'Soak the nozzle tip gently.', '轻轻浸泡喷嘴前端。', 'clogged nozzle 喷嘴堵塞', '区分：printhead=整个喷头；nozzle=微小的出墨嘴。'],
  ['exp4_125', 'cartridge', '/ˈkɑːrtrɪdʒ/', 'n.', '墨盒 / 耗材盒', '工作与学习', '🧪', 'Insert the new ink cartridge firmly.', '把新墨盒稳稳插到位。', 'We have ten spare cartridges left.', '我们还剩十个备用墨盒。', 'ink cartridge 墨盒', '更换墨盒时记住提醒客户戴手套！'],
  ['exp4_126', 'solvent', '/ˈsɑːlvənt/', 'n.', '溶剂 / 清洗液', '工作与学习', '🧴', 'Wear goggles when handling solvent.', '操作溶剂时请佩戴护目镜。', 'Store solvent in a cool cabinet.', '把溶剂存放在阴凉的柜子里。', 'cleaning solvent 清洗溶剂', '注意通风与防火：Keep away from heat!'],
  ['exp4_127', 'makeup', '/ˈmeɪkʌp/', 'n.', '稀释剂 / 补充液（CIJ）', '工作与学习', '🧪', 'Add a new bottle of makeup fluid.', '加一瓶新的稀释补充液。', 'The makeup level is running low.', '稀释液液位快不够了。', 'makeup fluid 稀释液', '注意工业里不是“化妆”，而是补充溶剂稀释液！'],
  ['exp4_128', 'viscosity', '/vɪˈskɑːsəti/', 'n.', '黏度（墨水）', '工作与学习', '📊', 'Check the ink viscosity alarm.', '检查一下墨水黏度报警。', 'Temperature changes affect viscosity.', '温度变化会影响墨水黏度。', 'ink viscosity 墨水黏度', 'CIJ 连续喷码机最核心运行参数之一。'],
  ['exp4_129', 'conveyor', '/kənˈveɪər/', 'n.', '输送带 / 传送线', '工作与学习', '🏭', 'Mount the head beside the conveyor.', '把喷头安装在输送带旁边。', 'Can we slow down the conveyor?', '我们能把传送带速度调慢点吗？', 'conveyor belt 传送带', '工厂现场常简称 the line 或 the belt。'],
  ['exp4_130', 'sensor', '/ˈsensər/', 'n.', '传感器 / 光电开关', '工作与学习', '📡', 'The product sensor triggers printing.', '产品传感器触发喷码。', 'Wipe dust off the sensor lens.', '擦掉传感器镜头上的灰尘。', 'photo sensor 光电传感器', '位置不准会直接导致喷码前后跑偏！'],
  ['exp4_131', 'photocell', '/ˈfoʊtoʊsel/', 'n.', '光电眼', '工作与学习', '👁️', 'The photocell LED should blink once.', '光电眼指示灯应该闪一下。', 'Adjust the photocell sensitivity.', '调整一下光电眼的灵敏度。', 'photocell trigger 光电触发', '海外客户也常直说 photo eye。'],
  ['exp4_132', 'encoder', '/ɪnˈkoʊdər/', 'n.', '编码器（测速同步）', '工作与学习', '⚙️', 'Install the encoder on the roller.', '把编码器装在滚筒上。', 'Without an encoder, width varies.', '没有编码器字宽会随速度变化。', 'shaft encoder 旋转编码器', '同步线速必备配件，保证字体大小一致！'],
  ['exp4_133', 'bracket', '/ˈbrækɪt/', 'n.', '支架 / 固定架', '工作与学习', '📐', 'Tighten all bolts on the bracket.', '拧紧支架上的所有螺栓。', 'This bracket prevents vibration.', '这个支架能防止震动。', 'mounting bracket 安装支架', '形容安装牢固：rigid/stable bracket。'],
  ['exp4_134', 'stand', '/stænd/', 'n./v.', '立柱架 / 落地架 / 站立', '工作与学习', '🏗️', 'Bolt the floor stand to the ground.', '把落地支架固定在地面上。', 'Please stand behind the yellow line.', '请站在黄线后面。', 'floor stand 落地机架', '机台安装稳固是避免重影的第一步。'],
  ['exp4_135', 'voltage', '/ˈvoʊltɪdʒ/', 'n.', '电压', '工作与学习', '⚡', 'Verify the local voltage first.', '先确认当地电压规格。', 'Is your plant 220V or 110V?', '你们工厂是 220V 还是 110V？', 'rated voltage 额定电压', '海外通电前第一铁律：Confirm voltage before power on!'],
  ['exp4_136', 'grounding', '/ˈɡraʊndɪŋ/', 'n.', '接地（防静电/抗干扰）', '工作与学习', '⏚', 'Proper grounding stops static noise.', '良好接地可以消除静电干扰。', 'Test the grounding wire with a meter.', '用万用表测一下接地线。', 'grounding wire 接地线', '英式常说 earthing；漏电或乱码常查接地！'],
  ['exp4_137', 'cable', '/ˈkeɪbl/', 'n.', '线缆 / 数据线', '工作与学习', '🔌', 'Keep the umbilical cable unbent.', '让喷头导管保持自然别死折。', 'Is the power cable long enough?', '电源线够长吗？', 'umbilical cable 喉管/喷头缆线', 'CIJ 的主电缆管通常叫 umbilical。'],
  ['exp4_138', 'connector', '/kəˈnektər/', 'n.', '接头 / 插接件', '工作与学习', '🔗', 'Reseat the loose sensor connector.', '把松脱的传感器接头重新插好。', 'Match the pin marks on the connector.', '对准接头上的针脚标记。', 'loose connector 接头松动', '排查信号异常先查 connector。'],
  ['exp4_139', 'wiring', '/ˈwaɪərɪŋ/', 'n.', '布线 / 接线', '工作与学习', '⚡', 'Check the wiring diagram carefully.', '仔细核对接线图。', 'Tidy wiring makes future repair easy.', '整齐的布线方便日后维修。', 'wiring diagram 接线图', '与现场电工沟通必备词。'],
  ['exp4_140', 'valve', '/vælv/', 'n.', '阀门 / 电磁阀', '工作与学习', '🚰', 'The solenoid valve did not open.', '电磁阀没有打开。', 'Close the air valve before cleaning.', '清洁前先关掉气阀。', 'solenoid valve 电磁阀', '墨路和气路故障高频词。'],
  ['exp4_141', 'pump', '/pʌmp/', 'n./v.', '泵 / 抽泵', '工作与学习', '⚙️', 'The ink pump pressure is too low.', '墨水泵压力太低了。', 'Turn off the pump before service.', '检修前先关闭泵体。', 'gear pump 齿轮泵', '也可指“往外抽水/抽气”。'],
  ['exp4_142', 'filter', '/ˈfɪltər/', 'n./v.', '过滤器 / 滤芯', '工作与学习', '🧺', 'Replace the main ink filter yearly.', '每年更换一次主墨水滤芯。', 'A blocked filter drops pressure.', '滤芯堵塞会导致压力下降。', 'ink filter 墨路过滤器', '常规年度保养清单核心项。'],
  ['exp4_143', 'pressure', '/ˈpreʃər/', 'n.', '压力 / 气压 / 墨压', '工作与学习', '⏲️', 'Keep air pressure at four bar.', '把气压维持在 4 bar。', 'Pressure jumped after startup.', '开机后压力升高了。', 'air pressure 气压', '注意看清单位：bar / psi / kPa。'],
  ['exp4_144', 'alignment', '/əˈlaɪnmənt/', 'n.', '对准 / 校准 / 居中对齐', '工作与学习', '🎯', 'The print alignment is off by 3 mm.', '喷印位置偏了 3 毫米。', 'Check sensor and head alignment.', '检查一下传感器和喷头的对准度。', 'out of alignment 未对准/偏位', '动词 align（对齐/调正）。'],
  ['exp4_145', 'clearance', '/ˈklɪrəns/', 'n.', '间隙 / 喷印距离', '工作与学习', '↔️', 'Keep a 5 mm clearance to the bottle.', '与瓶身保持 5 毫米的喷印间隙。', 'Check clearance for taller cartons.', '检查较高纸箱的通过间隙。', 'print distance / clearance 喷距', '防止产品撞坏喷头必核项！'],
  ['exp4_146', 'barcode', '/ˈbɑːrkoʊd/', 'n.', '条形码', '工作与学习', '📊', 'Test the barcode with a scanner.', '用扫码枪测一下这个条码。', 'Keep high contrast on barcodes.', '条码一定要保证高对比度。', 'scan the barcode 扫描条码', '二维码叫 QR code。'],
  ['exp4_147', 'batch', '/bætʃ/', 'n.', '批次 / 批号', '工作与学习', '🏷️', 'Enter today’s batch code carefully.', '仔细输入今天的批号。', 'This batch expires next December.', '这一批明年十二月到期。', 'batch code / lot number 批号', '生产打码常见简称：LOT。'],
  ['exp4_148', 'expiry', '/ɪkˈspaɪəri/', 'n.', '保质期 / 有效期（expiry date）', '工作与学习', '📅', 'Print the expiry date clearly.', '把有效期打印清楚。', 'Verify the expiry format with QA.', '和品控核对一下有效期格式。', 'expiry date (EXP) 有效期', '生产日期叫 MFG / production date。'],
  ['exp4_149', 'substrate', '/ˈsʌbstreɪt/', 'n.', '承印物 / 材质表面', '工作与学习', '📦', 'Which substrate are you printing on?', '你们是在什么材质上打码？', 'Glass and metal need special ink.', '玻璃和金属需要专用墨水。', 'print substrate 承印材质', '指纸箱、塑料膜、瓶盖、金属罐等被喷物体。'],
  ['exp4_150', 'adhesion', '/ədˈhiːʒn/', 'n.', '附着力（擦不掉程度）', '工作与学习', '✋', 'Run a rub test to check adhesion.', '做个摩擦测试看看附着力。', 'UV ink gives stronger adhesion.', 'UV 墨水附着力更强。', 'adhesion test 附着力测试', '客户最关心的打码指标之一！'],
  ['exp4_151', 'contrast', '/ˈkɑːntræst/', 'n.', '对比度', '工作与学习', '⚫', 'White ink gives better contrast here.', '这里用白墨对比度更高。', 'Dark bottles need light-colored ink.', '深色瓶身需要浅色墨水。', 'high contrast 高对比度', '影响条码扫描成功率的关键。'],
  ['exp4_152', 'drying', '/ˈdraɪɪŋ/', 'n./adj.', '干燥 / 快干', '工作与学习', '💨', 'Check the drying time before stacking.', '码垛前确认一下墨水干燥时间。', 'Fast-drying ink avoids smudging.', '快干墨水能防止蹭花。', 'drying time 干燥时间', '蹭花叫 smudge 或 smear！'],
  ['exp4_153', 'smudge', '/smʌdʒ/', 'v./n.', '蹭花 / 污迹', '工作与学习', '🖐️', 'Do not touch it—it might smudge.', '先别碰——可能会蹭花。', 'We saw a smudge on the film.', '我们在膜上看到有蹭花。', 'smudge-free 不易蹭花', '比 dirty 专业精准得多。'],
  ['exp4_154', 'clogged', '/klɑːɡd/', 'adj.', '堵塞的', '工作与学习', '🚫', 'A clogged head causes white lines.', '喷头堵塞会导致出现白线/断墨。', 'Flush the line if it feels clogged.', '如果觉得堵了就冲洗一下管路。', 'clogged nozzle/filter 喷嘴/滤芯堵塞', '动词 clog（堵塞）。'],
  ['exp4_155', 'leak', '/liːk/', 'v./n.', '泄漏 / 漏墨 / 漏气', '工作与学习', '💧', 'Check the fittings for any leak.', '检查接头有没有漏墨或漏气。', 'Stop immediately if ink leaks.', '如果漏墨请立刻停机。', 'ink leak 漏墨', '售后安全检查必说词。'],
  ['exp4_156', 'vibration', '/vaɪˈbreɪʃn/', 'n.', '震动 / 抖动', '工作与学习', '〰️', 'Belt vibration makes letters wavy.', '皮带震动会让字符发抖变形。', 'Add rubber pads to stop vibration.', '加橡胶垫来减震。', 'reduce vibration 减震', '动词 vibrate（震动）。'],
  ['exp4_157', 'calibration', '/ˌkælɪˈbreɪʃn/', 'n.', '校准 / 标定', '工作与学习', '🎛️', 'Finish encoder calibration first.', '先完成编码器校准。', 'Recalibrate after changing belts.', '换完皮带后需要重新校准。', 'speed calibration 速度校准', '动词 calibrate（校准）。'],
  ['exp4_158', 'commissioning', '/kəˈmɪʃənɪŋ/', 'n.', '调试投产 / 联机试车', '工作与学习', '🚀', 'Site commissioning takes two days.', '现场调试投产需要两天。', 'All tests passed commissioning.', '所有测试均已通过调试。', 'on-site commissioning 现场调试', '比 debug 更符合工业设备交付的正式术语！'],
  ['exp4_159', 'troubleshooting', '/ˈtrʌblʃuːtɪŋ/', 'n.', '故障排查', '工作与学习', '🔎', 'Next chapter covers troubleshooting.', '下一章讲常见故障排查。', 'Keep this troubleshooting sheet handy.', '把这张排障速查表放在手边。', 'troubleshooting guide 排障手册', '海外培训必讲模块！'],
  ['exp4_160', 'maintenance', '/ˈmeɪntənəns/', 'n.', '维护 / 保养', '工作与学习', '🔧', 'Daily maintenance takes five minutes.', '日常保养只要五分钟。', 'Log every maintenance task here.', '在这里记录每次保养事项。', 'preventive maintenance 预防性维护', '注意拼写不是 maintainence，而是 maintenance！'],
  ['exp4_161', 'firmware', '/ˈfɜːrmwer/', 'n.', '固件', '工作与学习', '💾', 'Do not power off during firmware update.', '固件升级期间切勿断电。', 'Check the current firmware version.', '查看当前的固件版本号。', 'firmware version 固件版本', '升级前先备份参数文件 backup settings。'],
  ['exp4_162', 'interface', '/ˈɪntərfeɪs/', 'n.', '界面 / 接口', '工作与学习', '🖥️', 'The touch interface supports English.', '触摸界面支持英文。', 'Use the RS-232 interface here.', '这里使用 RS-232 通信接口。', 'user interface 用户界面', '既指屏幕操作 UI，也指物理通讯口。'],
  ['exp4_163', 'template', '/ˈtemplət/', 'n.', '信息模板 / 版式', '工作与学习', '📄', 'Save this layout as a template.', '把这个排版存成模板。', 'Duplicate the template for line two.', '复制这个模板给二号线用。', 'message template 喷印模板', '设备里编辑喷印内容常叫 message 或 job。'],
  ['exp4_164', 'parameter', '/pəˈræmɪtər/', 'n.', '参数', '工作与学习', '🎚️', 'Do not change factory parameters.', '请不要随意修改出厂参数。', 'Note down the delay parameter.', '记下延迟时间参数。', 'print delay parameter 喷印延迟参数', '通常用复数 parameters。'],
  ['exp4_165', 'sample', '/ˈsæmpl/', 'n./v.', '样品 / 样件 / 抽检', '工作与学习', '🧪', 'Run ten sample bottles first.', '先跑十个样瓶测试。', 'Keep the approved sample for reference.', '留存签字确认的样件作参考。', 'approved sample 确认样品', '调试完务必拍照+留样确认！'],
  ['exp4_166', 'inspection', '/ɪnˈspekʃn/', 'n.', '检查 / 质检 / 验收', '工作与学习', '🔍', 'Visual inspection looks good today.', '今天目检效果很不错。', 'Pass the final safety inspection.', '通过最终安全检查。', 'visual inspection 目视检查', '动词 inspect（检查）。'],
  ['exp4_167', 'operator', '/ˈɑːpəreɪtər/', 'n.', '操作员', '工作与学习', '👷', 'Every operator should practice twice.', '每位操作员都要实操两遍。', 'Train the night-shift operator too.', '夜班操作员也要一起培训。', 'machine operator 设备操作工', '确保培训覆盖白班和夜班！'],
  ['exp4_168', 'technician', '/tekˈnɪʃn/', 'n.', '技术员 / 维修工', '工作与学习', '👨‍🔧', 'Their local technician learned fast.', '他们的本地技术员学得很快。', 'Hand spares to the lead technician.', '把备件交给负责的技术员。', 'field technician 现场技术员', '海外工程师自称常用 field service engineer。'],
  ['exp4_169', 'handover', '/ˈhændoʊvər/', 'n.', '交接 / 验收移交', '工作与学习', '🤝', 'Sign the handover document together.', '我们一起签一下验收交接单。', 'Prepare tools before shift handover.', '换班交接前先把工具备好。', 'handover report 移交验收报告', '项目收尾必说：sign the handover form。'],
  ['exp4_170', 'spare', '/sper/', 'adj./n.', '备用的 / 备件', '工作与学习', '🧰', 'Keep a spare fuse in the toolbox.', '工具箱里留一根备用保险丝。', 'Here is our spare parts list.', '这是我们的备件清单。', 'spare parts 备品备件', '复数常直接叫 spares。'],
  ['exp4_171', 'goggles', '/ˈɡɑːɡlz/', 'n.', '护目镜（总是复数）', '工作与学习', '🥽', 'Always wear safety goggles inside.', '进车间务必戴上护目镜。', 'Put on goggles before opening ink.', '开墨盒前先戴好护目镜。', 'safety goggles 安全护目镜', '国外工厂 EHS 安全红线装备！'],
  ['exp4_172', 'gloves', '/ɡlʌvz/', 'n.', '手套（常用复数）', '工作与学习', '🧤', 'Use nitrile gloves for solvent work.', '操作溶剂请用丁腈手套。', 'Throw used gloves in the hazard bin.', '用过的手套扔进危废桶。', 'protective gloves 防护手套', '一双手套说 a pair of gloves。'],
  ['exp4_173', 'ventilation', '/ˌventɪˈleɪʃn/', 'n.', '通风', '工作与学习', '🌬️', 'Keep good ventilation in this room.', '保持这个房间通风良好。', 'Turn on the exhaust for ventilation.', '打开排风扇加强通风。', 'good ventilation 良好通风', '溶剂型喷码机车间必备要求。'],
  ['exp4_174', 'hazard', '/ˈhæzərd/', 'n.', '隐患 / 危险源', '工作与学习', '⚠️', 'Static shock is a fire hazard here.', '这里静电火花是火灾隐患。', 'Report any trip hazard on the floor.', '地面有绊倒隐患要立刻报告。', 'safety hazard 安全隐患', '国外 EHS 培训超级高频词。'],
  ['exp4_175', 'flammable', '/ˈflæməbl/', 'adj.', '易燃的', '工作与学习', '🔥', 'Makeup fluid is highly flammable.', '稀释补充液是高度易燃物。', 'No smoking near flammable goods.', '易燃物旁边严禁吸烟。', 'flammable liquid 易燃液体', '墨水包装箱必印安全警示！'],
  ['exp4_176', 'lockout', '/ˈlɑːkaʊt/', 'n.', '断电挂牌上锁（LOTO）', '工作与学习', '🔒', 'Follow lockout rules before wiring.', '接线前严格遵守断电上锁规定。', 'Put your padlock on the switch.', '把你的挂锁锁在开关上。', 'lockout / tagout (LOTO) 挂牌上锁', '欧美大厂安全第一铁律。'],
  ['exp4_177', 'shutdown', '/ˈʃʌtdaʊn/', 'n.', '关机 / 停机', '工作与学习', '⏻', 'Run auto-flush before daily shutdown.', '每天关机前跑一次自动清洗。', 'Wait two minutes after shutdown.', '关机后等两分钟再拔电源。', 'proper shutdown 正常关机', '动词分开写：shut down the machine。'],
  ['exp4_178', 'startup', '/ˈstɑːrtʌp/', 'n.', '开机 / 启动', '工作与学习', '▶️', 'Check ink level at morning startup.', '早上开机时先检查墨位。', 'Startup takes about three minutes.', '开机启动大概需要三分钟。', 'startup checklist 开机检查表', '动词分开写：start up。'],
  ['exp4_179', 'alarm', '/əˈlɑːrm/', 'n./v.', '报警 / 警报', '工作与学习', '🚨', 'Note the exact alarm code on screen.', '把屏幕上的确切报警代码记下来。', 'Clear the alarm after fixing it.', '修好之后清除报警。', 'alarm code 报警代码', '远程售后发照片一定要拍到 alarm code！'],
  ['exp4_180', 'throughput', '/ˈθruːpʊt/', 'n.', '产能 / 通过量', '工作与学习', '📈', 'Line throughput is 200 bottles/min.', '产线产能是每分钟两百瓶。', 'The printer easily meets throughput.', '这台喷码机轻松满足产能要求。', 'line throughput 产线产能', '和客户核对喷码速度上限必用词。'],

  // B. 补充高频商务与生活核心词 (50: 181-230)
  ['exp4_181', 'approval', '/əˈpruːvl/', 'n.', '批准 / 签字确认', '工作与学习', '✅', 'We need QA approval to start.', '我们需要品控批准才能开始。', 'Get written approval before leaving.', '离开前务必拿到书面确认。', 'final approval 最终签批', '动词 approve（批准）。'],
  ['exp4_182', 'assumption', '/əˈsʌmpʃn/', 'n.', '假设 / 预设', '工作与学习', '💭', 'Verify voltage—do not make assumptions.', '核实电压——不要靠猜和假设。', 'That assumption turned out wrong.', '那个假设结果证明是错的。', 'make an assumption 做假设', '动词 assume（假设/以为）。'],
  ['exp4_183', 'barrier', '/ˈbæriər/', 'n.', '障碍 / 护栏', '工作与学习', '🚧', 'Photos overcome language barriers.', '照片能轻松克服语言障碍。', 'Place a safety barrier around here.', '在这里周围放上安全护栏。', 'language barrier 语言障碍', '海外现场画图+比划+照片超级有效。'],
  ['exp4_184', 'checkpoint', '/ˈtʃekpɔɪnt/', 'n.', '检查点 / 节点', '工作与学习', '🚩', 'Let us review every checkpoint.', '我们过一遍每个检查节点。', 'Show ID at the gate checkpoint.', '在门卫检查点出示证件。', 'daily checkpoint 每日进度节点', '也可指安检口。'],
  ['exp4_185', 'checklist', '/ˈtʃeklɪst/', 'n.', '检查清单', '工作与学习', '☑️', 'Print the startup checklist for staff.', '给员工打印一份开机检查表。', 'Tick each box on the checklist.', '逐项勾选清单上的每一格。', 'safety checklist 安全检查单', '培训交接最实用工具。'],
  ['exp4_186', 'clarify', '/ˈklærəfaɪ/', 'v.', '澄清 / 说明白', '工作与学习', '💡', 'Let me clarify that last step.', '让我把最后一步说明白。', 'Could you clarify the date format?', '你能确认说明一下日期格式吗？', 'clarify a question 澄清问题', '比 repeat 更精准，表“解释清楚避免误会”。'],
  ['exp4_187', 'compliant', '/kəmˈplaɪənt/', 'adj.', '合规的 / 符合标准的', '工作与学习', '📜', 'All wiring is safety compliant.', '所有接线均符合安全标准。', 'Use food-grade compliant inks.', '使用符合食品级标准的墨水。', 'fully compliant 完全合规', '名词 compliance（合规性）。'],
  ['exp4_188', 'condition', '/kənˈdɪʃn/', 'n.', '状况 / 条件 / 环境', '工作与学习', '🌡️', 'The room condition is quite humid.', '车间环境相当潮湿。', 'Inspect the box condition first.', '先检查箱体状况。', 'working condition 工况/运行状态', '常用复数 working conditions（工作环境）。'],
  ['exp4_189', 'contrast', '/ˈkɑːntræst/', 'n.', 'WAIT_DUP', '工作与学习', '⚫', 'WAIT', 'WAIT', 'WAIT', 'WAIT', 'WAIT', 'WAIT'],
  ['exp4_190', 'deadline', '/ˈdedlaɪn/', 'n.', 'WAIT_DUP', '工作与学习', '⏳', 'WAIT', 'WAIT', 'WAIT', 'WAIT', 'WAIT', 'WAIT'],
  ['exp4_191', 'default', '/dɪˈfɔːlt/', 'n./adj.', '默认设置', '工作与学习', '🔄', 'Reset to default settings carefully.', '谨慎恢复默认设置。', 'English is the default language.', '英文是默认语言。', 'factory default 出厂默认', '误改参数时常用来一键还原。'],
  ['exp4_192', 'diagram', '/ˈdaɪəɡræm/', 'n.', '示意图 / 结构图', '工作与学习', '📐', 'Draw a simple diagram on paper.', '在纸上画一张简单示意图。', 'Follow the arrow in the diagram.', '按示意图上的箭头方向看。', 'flow diagram 流程图', '现场跨语言沟通神器！'],
  ['exp4_193', 'document', '/ˈdɑːkjəmənt/', 'n./v.', '文档 / 记录归档', '工作与学习', '📁', 'Document every change you made.', '把你做的每次改动都记录下来。', 'Please print this document.', '请打印这份文档。', 'signed document 签字文档', '名词和动词重音不同。'],
  ['exp4_194', 'duration', '/dʊˈreɪʃn/', 'n.', '持续时间 / 时长', '时间', '⏱️', 'The whole trip duration is ten days.', '整个出差时长是十天。', 'Set the beep duration to 1 second.', '把蜂鸣时长设为 1 秒。', 'duration of the trip 行程时长', '比 time 更专业具体。'],
  ['exp4_195', 'efficient', '/ɪˈfɪʃnt/', 'adj.', '高效的', '工作与学习', '⚡', 'Batch testing is much more efficient.', '批量测试效率高多了。', 'She found an efficient shortcut.', '她找到了一个高效捷径。', 'highly efficient 非常高效', '名词 efficiency（效率）。'],
  ['exp4_196', 'equipment', '/ɪˈkwɪpmənt/', 'n.', '设备 / 装备（不可数）', '工作与学习', '🏭', 'Inspect all equipment before leaving.', '离开前检查一遍所有设备。', 'Wear protective equipment here.', '在这里请穿戴防护装备。', 'safety equipment 防护装备', '铁律：不可数名词，绝对不能加 -s！'],
  ['exp4_197', 'estimate', '/ˈestɪmət/', 'n./v.', '预估 / 估算', '工作与学习', '🧮', 'Can you give a rough time estimate?', '能给个大概的时间估算吗？', 'I estimate two hours for wiring.', '我估计接线需要两小时。', 'rough estimate 粗略估算', '动词读 /ˈestɪmeɪt/。'],
  ['exp4_198', 'fault', '/fɔːlt/', 'n.', '故障 / 过失', '工作与学习', '⚠️', 'A sensor fault stopped the line.', '传感器故障导致停线。', 'No worries—it is not your fault.', '别担心——不是你的错。', 'fault code 故障代码', '工业报错界面常用 fault。'],
  ['exp4_199', 'feature', '/ˈfiːtʃər/', 'n.', '功能 / 特点', '工作与学习', '✨', 'This auto-clean feature saves time.', '这个自动清洗功能很省时间。', 'Show me the barcode feature.', '给我演示一下条码功能。', 'key feature 核心功能', '介绍产品亮点必用词。'],
  ['exp4_200', 'format', '/ˈfɔːrmæt/', 'n./v.', '格式 / 排版', '工作与学习', '🗓️', 'Use DD/MM/YYYY date format here.', '这里使用日/月/年的日期格式。', 'Check the date format carefully.', '仔细核对日期格式（美式月日年 vs 欧式日月年）！', 'date format 日期格式', '国外最容易打错的就是 DD/MM 和 MM/DD！'],
  ['exp4_201', 'function', '/ˈfʌŋkʃn/', 'n./v.', '功能 / 正常运转', '工作与学习', '⚙️', 'All safety functions work properly.', '所有安全功能都正常运转。', 'Test this purge function once.', '测试一下这个排空冲洗功能。', 'purge function 冲洗排空功能', '形容机器正常：function well。'],
  ['exp4_202', 'guarantee', '/ˌɡærənˈtiː/', 'v./n.', '保证 / 质保', '购物与价格', '🛡️', 'We cannot guarantee zero dust.', '我们无法保证完全没有灰尘。', 'It comes with a two-year guarantee.', '它自带两年质保。', 'guarantee quality 保证质量', '注意拼写较长：gua-ran-tee。'],
  ['exp4_203', 'guide', '/ɡaɪd/', 'n./v.', '指南 / 向导 / 引导', '工作与学习', '🧭', 'I left a quick guide by the screen.', '我在屏幕旁放了份速查指南。', 'Guide the bottle smoothly straight.', '让瓶子平稳直行通过。', 'quick-start guide 快速上手指南', '喷码输送线上的护栏叫 guide rail（导轨）。'],
  ['exp4_204', 'indent', '/ˈɪndent/', 'n./v.', '缩进 / 凹痕', '工作与学习', '↩️', 'Check for any dent on the box.', '（参见 dent）查看文本缩进。', 'Leave a clean indent on line two.', '第二行留一个清晰的缩进。', 'check alignment 检查对齐', 'WAIT_DUP'],
  ['exp4_205', 'inventory', '/ˈɪnvəntɔːri/', 'n.', '库存 / 盘点清单', '购物与价格', '📦', 'Keep a two-month ink inventory.', '保持两个月的墨水库存。', 'Update spare inventory monthly.', '每月更新备件库存。', 'low inventory 库存偏低', '非常实用的仓储管理词。'],
  ['exp4_206', 'label', '/ˈleɪbl/', 'n./v.', '标签 / 贴标', '工作与学习', '🏷️', 'Print clearly on the white label.', '清晰打印在白色标签区域。', 'Label every cable before unplugging.', '拔线前给每根线缆贴好标签。', 'cable label 线缆标签', '拆装检修好习惯：Label everything!'],
  ['exp4_207', 'layout', '/ˈleɪaʊt/', 'n.', '布局 / 排版图', '工作与学习', '🗺️', 'Send the factory layout in advance.', '提前发一下车间布局图。', 'The text layout looks balanced.', '文字排版看起来很均衡。', 'line layout 产线布局', '出国前索要图纸必说：line layout。'],
  ['exp4_208', 'log', '/lɔːɡ/', 'n./v.', '日志 / 记录', '工作与学习', '📒', 'Save the error log to a USB drive.', '把报错日志存到 U 盘里。', 'Please log every ink refill.', '每次加墨请做个记录。', 'error log 故障日志', '远程技术支持必备附件！'],
  ['exp4_209', 'material', '/məˈtɪriəl/', 'n.', '材料 / 材质 / 资料', '工作与学习', '🧱', 'Is this bag plastic or foil material?', '这个袋子是塑料还是铝箔材质？', 'Here are the training materials.', '这是培训资料。', 'training materials 培训资料', '复数常指讲义、PPT 和视频教程。'],
  ['exp4_210', 'method', '/ˈmeθəd/', 'n.', '方法 / 方式', '工作与学习', '🧪', 'This cleaning method is safer.', '这种清洁方法更安全。', 'Try another troubleshooting method.', '试试另一种排障方法。', 'best method 最佳方法', '比 way 稍微正式精准一点。'],
  ['exp4_211', 'minimum', '/ˈmɪnɪməm/', 'n./adj.', '最小值 / 最低限度', '数字、时间、日期', '📉', 'Leave a minimum gap of three mm.', '至少留出 3 毫米的最小间隙。', 'Minimum training takes one hour.', '最少需要一小时培训。', 'minimum requirement 最低要求', '反义词 maximum（最大值）。'],
  ['exp4_212', 'maximum', '/ˈmæksɪməm/', 'n./adj.', '最大值 / 最高上限', '数字、时间、日期', '📈', 'Maximum belt speed is 60 m/min.', '最高传送带速度是每分钟 60 米。', 'Do not exceed the maximum load.', '切勿超过最大负载。', 'maximum speed 最高速度', '常缩写为 Min / Max。'],
  ['exp4_213', 'mode', '/moʊd/', 'n.', '模式 / 状态', '工作与学习', '🔀', 'Switch the unit to test mode.', '把设备切到测试模式。', 'Turn off sleep mode during checks.', '检查期间关闭休眠模式。', 'auto / manual mode 自动/手动模式', '高频界面按钮词。'],
  ['exp4_214', 'monitor', '/ˈmɑːnɪtər/', 'v./n.', '监控 / 观察 / 显示器', '工作与学习', '🖥️', 'Monitor the first hundred bottles.', '盯一下前一百个瓶子的效果。', 'Watch the readings on the monitor.', '看显示器上的读数。', 'monitor closely 密切观察', '调试投产刚跑线时超好用！'],
  ['exp4_215', 'mount', '/maʊnt/', 'v./n.', '安装固定 / 挂载架', '工作与学习', '🔩', 'Mount the head level to the belt.', '把喷头与皮带保持水平安装。', 'Use a wall mount for the screen.', '给屏幕用壁挂支架固定。', 'mount securely 牢固安装', '机械安装最精准的动词之一。'],
  ['exp4_216', 'operation', '/ˌɑːpəˈreɪʃn/', 'n.', '运行 / 操作 / 手术', '工作与学习', '▶️', 'Smooth operation starts tomorrow.', '明天开始正式平稳运行。', 'Read the operation steps once.', '先通读一遍操作步骤。', 'normal operation 正常运行', '标准作业流程 SOP = Standard Operating Procedure。'],
  ['exp4_217', 'outline', '/ˈaʊtlaɪn/', 'n./v.', '大纲 / 概要', '工作与学习', '📝', 'Here is today’s training outline.', '这是今天的培训大纲。', 'Outline the main steps on the board.', '在白板上列出主要步骤。', 'training outline 培训大纲', '开场先把大纲抛出来特别专业。'],
  ['exp4_218', 'overview', '/ˈoʊvərvjuː/', 'n.', '概览 / 总体介绍', '工作与学习', '👁️', 'Let us start with a quick overview.', '我们先来个简短的总体介绍。', 'Thanks for the helpful overview.', '谢谢你清晰的概览讲解。', 'quick overview 快速概览', '培训第一节课完美开场词！'],
  ['exp4_219', 'pending', '/ˈpendɪŋ/', 'adj.', '待处理的 / 等待确认的', '工作与学习', '⏳', 'One spare shipment is still pending.', '还有一票备件仍在等待发出。', 'Approval is pending manager review.', '批准正在等待经理审核。', 'pending approval 待审批', '邮件跟进状态高频词。'],
  ['exp4_220', 'period', '/ˈpɪriəd/', 'n.', '期间 / 周期 / 句号', '时间', '🗓️', 'Test over a two-hour period.', '连续测试两个小时的时间段。', 'Follow the warranty period terms.', '遵循质保期条款。', 'grace period 宽限期', '美式英语里“句号”也叫 period。'],
  ['exp4_221', 'permission', '/pərˈmɪʃn/', 'n.', '许可 / 准许', '工作与学习', '🛂', 'Ask permission before taking photos.', '在车间拍照前务必征得许可。', 'We got safety permission to weld.', '我们拿到了焊接动火许可。', 'ask for permission 请求许可', '国外工厂严禁未经允许拍产线！'],
  ['exp4_222', 'position', '/pəˈzɪʃn/', 'n./v.', '位置 / 定位 / 职位', '工作与学习', '📍', 'Mark the ideal position with tape.', '用胶带标记出理想安装位置。', 'Position the guide rail closer.', '把导轨定位得更靠近一点。', 'exact position 精确位置', '用记号笔/胶带做定位标记超专业。'],
  ['exp4_223', 'priority', '/praɪˈɔːrəti/', 'n.', '优先级 / 当务之急', '工作与学习', '🔥', 'Safety is always our top priority.', '安全永远是我们的第一优先级。', 'Fixing line one is top priority.', '修好一号线是当务之急。', 'top priority 首要任务', '复数 priorities。'],
  ['exp4_224', 'procedure', '/prəˈsiːdʒər/', 'n.', '步骤 / 规程 / 流程', '工作与学习', '📋', 'Follow the standard procedure.', '请按标准流程操作。', 'Write down the cleaning procedure.', '把清洗流程写下来。', 'standard procedure 标准规程', '即大厂每天强调的 SOP！'],
  ['exp4_225', 'purpose', '/ˈpɜːrpəs/', 'n.', '目的 / 用途', '工作与学习', '🎯', 'The purpose of this visit is setup.', '此行目的是进行设备安装。', 'What is the purpose of that knob?', '那个旋钮是干什么用的？', 'on purpose 故意地', '常说：the main purpose is...'],
  ['exp4_226', 'range', '/reɪndʒ/', 'n./v.', '范围 / 距离区间', '工作与学习', '↔️', 'Keep temperature in the safe range.', '把温度保持在安全范围内。', 'This model covers a wide range.', '这款机型覆盖范围很广。', 'operating range 工作范围', '参数表常用 Operating Temp. Range。'],
  ['exp4_227', 'summary', '/ˈsʌməri/', 'n.', '总结 / 汇总', '工作与学习', '📄', 'I will email a short summary today.', '我今天发封简短的总结邮件。', 'Here is a quick training summary.', '这是培训要点总结。', 'in summary 总的来说', '出差收尾必发：visit summary email。'],
  ['exp4_228', 'surface', '/ˈsɜːrfɪs/', 'n.', '表面', '工作与学习', '⬜', 'Clean oil off the metal surface.', '把金属表面的油污擦干净。', 'Is the print surface flat or curved?', '打码表面是平的还是弧面的？', 'dry surface 干燥表面', '表面有水珠/油膜会严重影响附着力！'],
  ['exp4_229', 'tighten', '/ˈtaɪtn/', 'v.', '拧紧 / 拉紧', '工作与学习', '🔧', 'Tighten the clamp by hand first.', '先用手把夹紧块拧紧。', 'Do not over-tighten plastic screws.', '别把塑料螺丝拧得太紧滑丝。', 'over-tighten 拧过头', '反义动作 loosen（拧松）。'],
  ['exp4_230', 'verify', '/ˈverɪfaɪ/', 'v.', '核实 / 验证', '工作与学习', '✔️', 'Verify the barcode scans cleanly.', '验证一下条码能一次扫出来。', 'Please verify the serial number.', '请核实一下设备序列号。', 'verify with 找……核实', '比 check 更正式精准，常用在验收环节。'],
];

// Clean 3 draft placeholders (exp4_189, exp4_190, exp4_204) with brand-new high-value terms
const CLEAN_4B = ROWS_4B.map((r) => {
  if (r[0] === 'exp4_189') {
    return ['exp4_189', 'consumable', '/kənˈsuːməbl/', 'n./adj.', '耗材（墨水/溶剂/滤芯）', '工作与学习', '📦', 'Order consumables two months ahead.', '耗材请提前两个月下单。', 'Track consumable usage weekly.', '每周记录一下耗材消耗量。', 'consumable stock 耗材库存', '喷码机售后核心词：墨盒/稀释液/滤芯统称 consumables。'] as CompactVocabTuple;
  }
  if (r[0] === 'exp4_190') {
    return ['exp4_190', 'downtime', '/ˈdaʊntaɪm/', 'n.', '停机时间 / 停产时长', '工作与学习', '⏱️', 'Fast fixes reduce factory downtime.', '快速修复能减少工厂停机时间。', 'We had zero downtime this week.', '本周我们实现了零停机。', 'reduce downtime 缩短停机', '工厂老板最敏感的核心指标！'] as CompactVocabTuple;
  }
  if (r[0] === 'exp4_204') {
    return ['exp4_204', 'orientation', '/ˌɔːriənˈteɪʃn/', 'n.', '朝向 / 方向 / 岗前引导', '工作与学习', '🧭', 'Check the bottle orientation first.', '先确认瓶子经过时的朝向。', 'Text orientation looks upside down.', '文字方向看起来印反/倒过来了。', 'print orientation 喷印朝向', '调试时常遇到字体镜像或倒置！'] as CompactVocabTuple;
  }
  return r;
});

export const VOCAB_EXPANSION_WORDS_4B: VocabWord[] = CLEAN_4B.map(fromTuple).map(enrichVocabWord);
