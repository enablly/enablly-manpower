/* Trilingual switcher — EN (default) / BM / 中文.
   Every translatable element carries data-i18n (innerHTML), data-i18n-ph (placeholder)
   or data-i18n-aria (aria-label). Each entry is [EN, BM, ZH]; BM is the site's original copy.
   Other scripts: window.i18n.t(key), window.i18n.lang, and the "langchange" event on document. */
(function () {
  "use strict";
  var LANGS = ["en", "bm", "zh"], HTML_LANG = { en: "en", bm: "ms", zh: "zh-Hans" }, KEY = "em-lang";
  var T = {"title":["Enablly Manpower — Foreign worker recruitment through FWCMS","Enablly Manpower — Pengambilan pekerja asing melalui FWCMS","Enablly Manpower — 通过 FWCMS 聘请外籍员工"],
"desc":["All sectors are now open. Foreign worker recruitment for Malaysian employers through FWCMS with Agensi Pekerjaan Swasta CKS Sdn Bhd. We handle it, you focus.","Semua sektor dah dibuka. Pengambilan pekerja asing untuk majikan Malaysia melalui FWCMS bersama Agensi Pekerjaan Swasta CKS Sdn Bhd. Kami urus, anda fokus.","所有行业现已开放。Enablly 与 Agensi Pekerjaan Swasta CKS Sdn Bhd 合作，通过 FWCMS 为马来西亚雇主聘请外籍员工。我们处理，您专注。"],
"s001":["Skip to content","Langkau ke kandungan","跳至正文"],
"s002":["Sectors","Sektor","行业"],
"s003":["Process","Proses","流程"],
"s004":["Costs","Kos","费用"],
"s005":["Documents","Dokumen","文件"],
"s006":["FAQ","FAQ","常见问题"],
"s007":["A collaboration between Enablly and Agensi Pekerjaan Swasta CKS Sdn Bhd","Projek kerjasama antara Enablly dan Agensi Pekerjaan Swasta CKS Sdn Bhd","Enablly 与 Agensi Pekerjaan Swasta CKS Sdn Bhd 合作项目"],
"s008":["NEW: ALL SECTORS NOW OPEN!","TERKINI: SEMUA SEKTOR DIBUKA!","最新：所有行业现已开放！"],
"s009":["Staff up.","Tambah pekerja,","人手到位，"],
"s010":["Scale up","besarkan bisnes","业务扩张"],
"s010b":["The wait is over","Penantian dah tamat","等待结束"],
"s010c":["End the shortage","Cukup pekerja","告别用工荒"],
"s010d":["Take on more work","Ambil lebih kerja","承接更多订单"],
"s010e":["Affordable manpower","Kos pekerja berpatutan","高性价比人力"],
"og_title":["Staff Up. Scale Up. — Foreign Worker Recruitment Malaysia | Enablly Manpower","Tambah Pekerja, Besarkan Bisnes — Pengambilan Pekerja Asing Malaysia | Enablly Manpower","人手到位，业务扩张 — 马来西亚外籍员工招聘 | Enablly Manpower"],
"s011":["Stop turning down work for lack of hands. Foreign worker recruitment is now open through FWCMS for every sector below, so you can bring in cost-effective manpower and grow. From the MYFutureJobs advert to permits issued — <strong>we handle it, you focus.</strong>","Jangan tolak kerja lagi sebab tak cukup orang. Pengambilan pekerja asing kini dibuka melalui FWCMS untuk semua sektor di bawah — masa untuk tambah tenaga kerja yang kos efektif dan kembangkan bisnes anda. Dari iklan MYFutureJobs sampai permit dikeluarkan — <strong>kami urus, anda fokus.</strong>","不必再因人手不足而推掉订单。外籍员工招聘现已通过 FWCMS 向以下所有行业开放，您可以引进高性价比的人力，扩大业务。从 MYFutureJobs 招聘广告到准证签发 — <strong>我们处理，您专注。</strong>"],
"s012":["Ask on WhatsApp","Tanya di WhatsApp","WhatsApp 咨询"],
"s013":["Fill in the employer form","Isi borang majikan","填写雇主表格"],
"s014":["Run together with Agensi Pekerjaan Swasta CKS Sdn Bhd (1101575-V) — a JTK &amp; FWCMS licensed agency.","Dikendalikan bersama Agensi Pekerjaan Swasta CKS Sdn Bhd (1101575-V) — agensi berlesen JTK &amp; FWCMS.","与 Agensi Pekerjaan Swasta CKS Sdn Bhd (1101575-V) 联合办理 — 持有 JTK &amp; FWCMS 执照的中介机构。"],
"s015":["THE LONG WAIT FOR WORKERS IS OVER — FWCMS IS NOW OPEN FOR <span class=\"yl\">ALL SECTORS</span>","PENANTIAN PANJANG UNTUK PEKERJA DAH BERAKHIR — FWCMS KINI DIBUKA UNTUK <span class=\"yl\">SEMUA SEKTOR</span>","等待员工的日子结束了 — FWCMS 现已向<span class=\"yl\">所有行业</span>开放"],
"s016":["LICENSED AGENCY<br/>(JTK &amp; FWCMS)","AGENSI BERLESEN<br/>(JTK &amp; FWCMS)","持牌中介<br/>(JTK &amp; FWCMS)"],
"s017":["FAST AND ORDERLY<br/>PROCESS","PROSES CEPAT<br/>DAN TERATUR","流程快速<br/>井然有序"],
"s018":["QUALITY FOREIGN<br/>WORKERS","PEKERJA ASING<br/>BERKUALITI","优质<br/>外籍员工"],
"s019":["TRUSTED BY<br/>EMPLOYERS","MAJIKAN<br/>DIPERCAYAI","深受雇主<br/>信赖"],
"s020":["Sectors open through FWCMS","Sektor yang dibuka melalui FWCMS","通过 FWCMS 开放的行业"],
"s021":["ALL SECTORS INCLUDING","SEMUA SEKTOR TERMASUK","涵盖所有行业"],
"s022":["CONSTRUCTION","PEMBINAAN","建筑"],
"s023":["PLANTATION","PERLADANGAN","种植"],
"s024":["AGRICULTURE","PERTANIAN","农业"],
"s025":["MANUFACTURING","PEMBUATAN","制造"],
"s026":["SERVICES","PERKHIDMATAN","服务"],
"s027":["MINING &amp; QUARRYING","PERLOMBONGAN &amp; KUARI","采矿与采石"],
"s028":["HOTEL","HOTEL","酒店"],
"s029":["SPA","SPA","水疗"],
"s030":["GOLF CLUB","KELAB GOLF","高尔夫俱乐部"],
"s031":["PORTS AND KOALLIM/<wbr/>CFPT/<wbr/>RR","PELABUHAN DAN KOALLIM/<wbr/>CFPT/<wbr/>RR","港口及 KOALLIM/<wbr/>CFPT/<wbr/>RR"],
"s032":["SOUVENIRS (CENDERAMATA)","CENDERAMATA (SOUVENIR)","纪念品 (CENDERAMATA)"],
"s033":["According to the FWCMS system, foreign worker applications are now <b>OPEN</b> for <b>ALL SECTORS</b>. Seize the opportunity &amp; get quality workers now!","Berdasarkan sistem FWCMS, permohonan pekerja asing kini <b>DIBUKA</b> untuk <b>SEMUA SEKTOR</b>. Ambil peluang &amp; dapatkan pekerja berkualiti sekarang!","根据 FWCMS 系统，外籍员工申请现已向<b>所有行业</b><b>开放</b>。把握机会，立即获取优质员工！"],
"s034":["Eligibility of each application is confirmed in the FWCMS system by sector and sub-sector at the time of application.","Kelayakan setiap permohonan disahkan di dalam sistem FWCMS mengikut sektor dan sub-sektor semasa permohonan dibuat.","每项申请的资格将在提交申请时，由 FWCMS 系统按行业及子行业进行核实。"],
"s035":["Act now before the quota runs out or policy changes are introduced. Contact us today for <b>INFORMATION &amp; ADVICE.</b>","Bertindak segera sebelum kuota habis atau perubahan dasar diperkenalkan. Segera hubungi kami untuk <b>MAKLUMAT &amp; KHIDMAT NASIHAT.</b>","请在配额用完或新政策推出前尽快行动。立即联系我们获取<b>资讯及咨询服务。</b>"],
"s036":["WORK WITH US:<br/><b>SAFE, EFFICIENT &amp; TRANSPARENT</b>","URUSAN DENGAN KAMI,<br/><b>SELAMAT, CEKAP &amp; TELUS</b>","与我们合作，<br/><b>安全、高效、透明</b>"],
"s037":["Why employers choose us","Kenapa majikan pilih kami","雇主为何选择我们"],
"s038":["Licensed &amp; legitimate","Berlesen &amp; sah","持牌合法"],
"s039":["Foreign workers can only be recruited through a JTKSM Class C licensed agency. CKS is a JTK &amp; FWCMS licensed private employment agency.","Pengambilan pekerja asing hanya boleh dibuat melalui agensi berlesen C JTKSM. CKS ialah agensi pekerjaan swasta berlesen JTK &amp; FWCMS.","外籍员工只能通过持有 JTKSM C 类执照的中介聘请。CKS 是持有 JTK &amp; FWCMS 执照的私营职业中介。"],
"s040":["We handle it end to end","Kami urus hujung ke hujung","一站式全程办理"],
"s041":["MYFutureJobs advertising, Section 60K approval, eQuota application, screening in the source country, levy, calling visa, FOMEMA and PLKS — all arranged for you.","Iklan MYFutureJobs, kelulusan Seksyen 60K, permohonan eQuota, saringan di negara sumber, levi, visa panggilan, FOMEMA dan PLKS — semua disusun untuk anda.","MYFutureJobs 招聘广告、第60K条批准、eQuota 申请、来源国筛选、劳工税、入境签证、FOMEMA 及 PLKS — 全部为您安排妥当。"],
"s042":["Clear costs from the start","Kos jelas dari awal","费用从一开始就清楚"],
"s043":["The levy and mandatory costs are explained before you commit. No levy deductions from workers' wages — that is the employer's obligation.","Levi dan kos wajib diterangkan sebelum anda komited. Tiada potongan levi daripada gaji pekerja — itu kewajipan majikan.","劳工税及强制性费用会在您确认前详细说明。劳工税不得从员工工资中扣除 — 这是雇主的责任。"],
"s044":["Fast answers on WhatsApp","Jawapan pantas di WhatsApp","WhatsApp 快速回复"],
"s045":["Just ask. We reply with your next step, not a brochure.","Tanya terus. Kami balas dengan langkah seterusnya, bukan brosur.","直接咨询。我们回复您的下一步，而不是宣传册。"],
"s046":["Recruitment process — step by step","Proses pengambilan — langkah demi langkah","聘请流程 — 逐步说明"],
"s047":["MYFutureJobs advert","Iklan MYFutureJobs","MYFutureJobs 招聘广告"],
"s048":["The position is advertised for at least 14 working days and local candidates are interviewed first.","Jawatan diiklankan sekurang-kurangnya 14 hari bekerja dan calon tempatan ditemu duga terlebih dahulu.","职位须刊登至少14个工作日，并须先面试本地求职者。"],
"s049":["Company registration on FWCMS","Pendaftaran syarikat di FWCMS","在 FWCMS 注册公司"],
"s050":["SSM documents and the sector licence are uploaded to the system.","Dokumen SSM dan lesen sektor dimuat naik ke sistem.","将 SSM 文件及行业执照上传至系统。"],
"s051":["Section 60K approval","Kelulusan Seksyen 60K","第60K条批准"],
"s052":["Approval from the Director General of Labour to employ non-citizen workers, through FWCMS.","Kelulusan Ketua Pengarah Tenaga Kerja untuk mengambil pekerja bukan warganegara, melalui FWCMS.","通过 FWCMS 获得劳工局总监批准，以聘请非公民员工。"],
"s053":["FWe application &amp; employer interview","Permohonan FWe &amp; temu duga majikan","FWe 申请及雇主面试"],
"s054":["Number of workers, positions and sector are stated; the employer attends an interview with the authorities if required.","Bilangan pekerja, jawatan dan sektor dinyatakan; majikan menghadiri temu duga pihak berkuasa jika diperlukan.","列明员工人数、职位及行业；如有需要，雇主须出席当局面试。"],
"s055":["eQuota decision (SKB)","Keputusan eQuota (SKB)","eQuota 审批结果 (SKB)"],
"s056":["KESUMA decides according to the national ceiling and eligibility. Target: SKB within 14 days for a complete application.","KESUMA membuat keputusan mengikut siling kebangsaan dan kelayakan. Sasaran SKB dalam 14 hari untuk permohonan lengkap.","KESUMA 根据全国配额上限及资格作出决定。完整申请的 SKB 目标审批时间为14天内。"],
"s057":["Recruitment in the source country","Pengambilan di negara sumber","在来源国招聘"],
"s058":["Only through source-country agencies registered on FWCMS, including bio-medical screening.","Hanya melalui agensi negara sumber yang berdaftar di FWCMS, termasuk saringan bio-perubatan.","仅可通过在 FWCMS 注册的来源国中介办理，包括生物医学筛查。"],
"s059":["Levy, bond &amp; calling visa (eVDR)","Levi, bon &amp; visa panggilan (eVDR)","劳工税、保证金及入境签证 (eVDR)"],
"s060":["Levy and security bond are paid, insurance is purchased and the calling visa is applied for in FWCMS.","Levi dan bon keselamatan dibayar, insurans dibeli, visa panggilan dipohon di dalam FWCMS.","缴付劳工税及保证金、购买保险，并在 FWCMS 内申请入境签证。"],
"s061":["Arrival, FOMEMA &amp; PLKS","Ketibaan, FOMEMA &amp; PLKS","抵达、FOMEMA 及 PLKS"],
"s062":["FOMEMA medical check within 30 days of arrival, then the PLKS permit is issued by the Immigration Department.","Pemeriksaan FOMEMA dalam 30 hari selepas ketibaan, kemudian permit PLKS dikeluarkan oleh Imigresen.","抵达后30天内完成 FOMEMA 体检，随后由移民局签发 PLKS 准证。"],
"s063":["Overall estimate: 3–6 months from the first advert until workers arrive, depending on staged quota approval. No licensed agency can guarantee quota approval — the decision rests with the government.","Anggaran keseluruhan: 3–6 bulan dari iklan pertama hingga pekerja tiba, bergantung pada kelulusan kuota berperingkat. Tiada agensi berlesen boleh menjamin kelulusan kuota — keputusan adalah pihak kerajaan.","整体预估：从首次刊登广告到员工抵达约需3–6个月，视分阶段配额批准而定。任何持牌中介都无法保证配额获批 — 决定权在政府。"],
"s064":["Costs borne by the employer","Kos yang ditanggung majikan","雇主承担的费用"],
"s065":["Annual levy","Levi tahunan","年度劳工税"],
"s066":["<strong>RM1,850</strong> per worker per year (manufacturing, construction, services, mining &amp; quarrying) · <strong>RM640</strong> per worker per year (plantation &amp; agriculture). Paid by the employer, cannot be deducted from workers' wages.","<strong>RM1,850</strong> seorang setahun (pembuatan, pembinaan, perkhidmatan, perlombongan &amp; kuari) · <strong>RM640</strong> seorang setahun (perladangan &amp; pertanian). Dibayar majikan, tidak boleh dipotong daripada gaji pekerja.","每人每年 <strong>RM1,850</strong>（制造、建筑、服务、采矿与采石）· 每人每年 <strong>RM640</strong>（种植与农业）。由雇主缴付，不得从员工工资中扣除。"],
"s067":["Security bond","Bon keselamatan","保证金"],
"s068":["<strong>RM500–RM1,500</strong> depending on the worker's nationality; refunded when the worker returns home legally.","<strong>RM500–RM1,500</strong> mengikut warganegara pekerja; dipulangkan apabila pekerja pulang secara sah.","<strong>RM500–RM1,500</strong>，视员工国籍而定；员工合法返国后退还。"],
"s069":["Other costs","Kos lain","其他费用"],
"s070":["Pass &amp; processing fees, FOMEMA medical check, mandatory foreign worker insurance (SPIKPA), statutory contributions, Act 446-compliant accommodation, and agency fees — all explained in a written quotation before you commit.","Fi pas &amp; pemprosesan, pemeriksaan FOMEMA, insurans pekerja asing wajib (SPIKPA), caruman berkanun, penginapan bertaraf Akta 446, dan fi agensi — semua akan diterangkan dalam sebut harga bertulis sebelum anda komited.","准证及处理费、FOMEMA 体检、强制性外籍员工保险 (SPIKPA)、法定缴款、符合《446法令》标准的住宿，以及中介费 — 全部会在您确认前以书面报价说明。"],
"s071":["Minimum wage","Gaji minimum","最低工资"],
"s072":["<strong>RM1,700</strong> now; <strong>RM2,000</strong> from June 2027 (Budget 2027).","<strong>RM1,700</strong> sekarang; <strong>RM2,000</strong> mulai Jun 2027 (Belanjawan 2027).","目前 <strong>RM1,700</strong>；2027年6月起 <strong>RM2,000</strong>（2027年财政预算案）。"],
"s073":["Documents the employer needs to prepare","Dokumen yang perlu disediakan majikan","雇主须准备的文件"],
"s074":["SSM company profile","Profil syarikat SSM","SSM 公司资料"],
"s075":["Sector licence (e.g. CIDB certificate for construction)","Lesen sektor (contoh: sijil CIDB untuk pembinaan)","行业执照（例如：建筑业 CIDB 证书）"],
"s076":["Latest 3 months of EPF &amp; SOCSO statements","Penyata EPF &amp; SOCSO 3 bulan terkini","最近3个月 EPF &amp; SOCSO 缴款记录"],
"s077":["MYFutureJobs advert reference and local candidate interview records","Rujukan iklan MYFutureJobs dan rekod temu duga calon tempatan","MYFutureJobs 广告参考及本地求职者面试记录"],
"s078":["Section 60K approval letter","Surat kelulusan Seksyen 60K","第60K条批准信"],
"s079":["Company financial statements","Penyata kewangan syarikat","公司财务报表"],
"s080":["Worker accommodation details and Act 446 Certificate of Accommodation","Maklumat penginapan pekerja dan Sijil Perakuan Penginapan Akta 446","员工住宿资料及《446法令》住宿证书"],
"s081":["Identity card of director/signatory","Kad pengenalan pengarah/penandatangan","董事/签署人身份证"],
"s082":["Organisation chart (number of local vs foreign workers)","Carta organisasi (bilangan pekerja tempatan vs asing)","组织架构图（本地与外籍员工人数）"],
"s083":["Employer FAQ","Soalan lazim majikan","雇主常见问题"],
"s084":["Which sectors can hire foreign workers now?","Sektor apa yang boleh mengambil pekerja asing sekarang?","目前哪些行业可以聘请外籍员工？"],
"s085":["All the sectors listed on this page — construction, plantation, agriculture, manufacturing, services, mining &amp; quarrying, hotel, spa, golf club, ports and stevedoring, and souvenirs — are open for applications through FWCMS. Final eligibility is confirmed in the system at the time of application.","Semua sektor yang disenaraikan di halaman ini — pembinaan, perladangan, pertanian, pembuatan, perkhidmatan, perlombongan &amp; kuari, hotel, spa, kelab golf, pelabuhan dan stevedoring, serta cenderamata — dibuka untuk permohonan melalui FWCMS. Kelayakan akhir disahkan di dalam sistem semasa permohonan dibuat.","本页列出的所有行业 — 建筑、种植、农业、制造、服务、采矿与采石、酒店、水疗、高尔夫俱乐部、港口及装卸，以及纪念品 — 均已开放通过 FWCMS 申请。最终资格将在申请时由系统核实。"],
"s086":["What is the first step?","Apa langkah pertama?","第一步是什么？"],
"s087":["Advertise the position on MYFutureJobs for at least 14 working days and interview local candidates. Only then is Section 60K approval applied for.","Iklankan jawatan di MYFutureJobs sekurang-kurangnya 14 hari bekerja dan temu duga calon tempatan. Selepas itu barulah kelulusan Seksyen 60K dipohon.","在 MYFutureJobs 刊登职位至少14个工作日，并面试本地求职者。之后才可申请第60K条批准。"],
"s088":["What is Section 60K approval?","Apa itu kelulusan Seksyen 60K?","什么是第60K条批准？"],
"s089":["Approval from the Director General of Labour under the Employment Act 1955 to employ non-citizen workers, applied for through FWCMS. The assessment covers: an operating business, a signed Employer Declaration, no outstanding labour cases, and minimum wage compliance. Hiring workers without this approval can lead to a fine of up to RM100,000 and/or 5 years' imprisonment.","Kelulusan Ketua Pengarah Tenaga Kerja di bawah Akta Kerja 1955 untuk mengambil pekerja bukan warganegara, dipohon melalui FWCMS. Penilaian meliputi: perniagaan beroperasi, Akuan Majikan ditandatangani, tiada kes buruh tertunggak, dan pematuhan gaji minimum. Mengambil pekerja tanpa kelulusan ini boleh didenda sehingga RM100,000 dan/atau penjara 5 tahun.","根据《1955年雇佣法令》由劳工局总监发出的批准，允许聘请非公民员工，须通过 FWCMS 申请。评估内容包括：业务正常运作、已签署雇主声明、无未结劳资案件，以及遵守最低工资规定。未获此批准而聘请员工，可被罚款最高 RM100,000 及/或监禁5年。"],
"s090":["Where is the quota application made?","Di mana permohonan kuota dibuat?","配额申请在哪里提交？"],
"s091":["Online only, in the eQuota module on FWCMS (fwcms.com.my) under KESUMA. The application is in the employer's own name; the licensed agency helps prepare and coordinate the application with you.","Secara dalam talian sahaja, dalam modul eQuota di FWCMS (fwcms.com.my) di bawah KESUMA. Permohonan adalah atas nama majikan sendiri; agensi berlesen membantu menyediakan dan menyelaraskan permohonan bersama anda.","仅限在线提交，通过 KESUMA 旗下 FWCMS (fwcms.com.my) 的 eQuota 模块办理。申请以雇主本身名义提交；持牌中介协助您准备及协调申请。"],
"s092":["How long does the whole process take?","Berapa lama keseluruhan proses?","整个流程需要多长时间？"],
"s093":["KESUMA's target is a Conditional Approval Letter (SKB) within 14 days for a complete application. The whole process — advert, approvals, recruitment in the source country, levy, visa, travel, FOMEMA and PLKS — usually takes 3–6 months. Quota approval is staged according to the national ceiling, so timing cannot be guaranteed.","Sasaran KESUMA ialah Surat Kelulusan Bersyarat (SKB) dalam 14 hari untuk permohonan lengkap. Keseluruhan proses — iklan, kelulusan, pengambilan di negara sumber, levi, visa, perjalanan, FOMEMA dan PLKS — biasanya 3–6 bulan. Kelulusan kuota adalah berperingkat mengikut siling kebangsaan, jadi tempoh tidak dapat dijamin.","KESUMA 的目标是在14天内为完整申请发出有条件批准信 (SKB)。整个流程 — 广告、批准、来源国招聘、劳工税、签证、行程、FOMEMA 及 PLKS — 通常需要3–6个月。配额按全国上限分阶段批准，因此时间无法保证。"],
"s094":["What documents do I need to prepare?","Dokumen apa yang perlu saya sediakan?","我需要准备哪些文件？"],
"s095":["See the <a href=\"#dokumen\">Documents</a> list on this page — SSM, sector licence, EPF/SOCSO statements, MYFutureJobs records, 60K letter, financial statements, Act 446 accommodation details and organisation chart.","Lihat senarai <a href=\"#dokumen\">Dokumen</a> di halaman ini — SSM, lesen sektor, penyata EPF/SOCSO, rekod MYFutureJobs, surat 60K, penyata kewangan, maklumat penginapan Akta 446 dan carta organisasi.","请参阅本页的<a href=\"#dokumen\">文件</a>清单 — SSM、行业执照、EPF/SOCSO 缴款记录、MYFutureJobs 记录、60K 批准信、财务报表、《446法令》住宿资料及组织架构图。"],
"s096":["How much does it cost the employer?","Berapa kos untuk majikan?","雇主需要承担多少费用？"],
"s097":["Levy of RM1,850 per worker per year (RM640 for plantation &amp; agriculture), security bond of RM500–RM1,500, pass/processing fees, FOMEMA, mandatory insurance, statutory contributions, accommodation and agency fees. A full written quotation is provided before you commit.","Levi RM1,850 seorang setahun (RM640 untuk perladangan &amp; pertanian), bon keselamatan RM500–RM1,500, fi pas/pemprosesan, FOMEMA, insurans wajib, caruman berkanun, penginapan dan fi agensi. Sebut harga bertulis penuh diberikan sebelum anda komited.","劳工税每人每年 RM1,850（种植与农业为 RM640）、保证金 RM500–RM1,500、准证/处理费、FOMEMA、强制性保险、法定缴款、住宿及中介费。我们会在您确认前提供完整的书面报价。"],
"s098":["Can the levy be deducted from workers' wages?","Bolehkah levi dipotong daripada gaji pekerja?","劳工税可以从员工工资中扣除吗？"],
"s099":["No. The levy is the employer's obligation and cannot be deducted from workers' wages in any way.","Tidak. Levi adalah kewajipan majikan dan tidak boleh dipotong daripada gaji pekerja dalam apa cara sekalipun.","不可以。劳工税是雇主的责任，不得以任何方式从员工工资中扣除。"],
"s100":["Why must I go through a licensed agency?","Kenapa mesti melalui agensi berlesen?","为什么必须通过持牌中介？"],
"s101":["Employers cannot recruit workers directly from abroad. Recruitment must go through a Malaysian private employment agency holding a JTKSM Class C licence — the only category that covers placement of non-citizen workers — and a source-country agency registered on FWCMS. CKS's licence can be checked in the JTKSM register.","Majikan tidak boleh mengambil pekerja terus dari luar negara. Pengambilan mesti melalui agensi pekerjaan swasta Malaysia berlesen C JTKSM — satu-satunya kategori yang meliputi penempatan pekerja bukan warganegara — dan agensi negara sumber yang berdaftar di FWCMS. Lesen CKS boleh disemak dalam daftar JTKSM.","雇主不能直接从海外聘请员工。招聘必须通过持有 JTKSM C 类执照的马来西亚私营职业中介 — 这是唯一涵盖非公民员工安置的类别 — 以及在 FWCMS 注册的来源国中介办理。CKS 的执照可在 JTKSM 登记册中查询。"],
"s102":["Which countries do workers come from, and who is eligible?","Pekerja dari negara mana, dan siapa yang layak?","员工来自哪些国家？谁符合资格？"],
"s103":["15 source countries are listed (12 active), with conditions by sector, nationality and gender. Workers must be aged 18–45, pass bio-medical screening in the source country and FOMEMA in Malaysia, and clear a police record check before entry.","15 negara sumber disenaraikan (12 aktif), dengan syarat mengikut sektor, warganegara dan jantina. Pekerja mestilah berumur 18–45 tahun, lulus saringan bio-perubatan di negara sumber dan FOMEMA di Malaysia, serta tapisan rekod polis sebelum masuk.","共列出15个来源国（12个开放中），并按行业、国籍及性别设有条件。员工须年满18–45岁，通过来源国的生物医学筛查及马来西亚的 FOMEMA 体检，并在入境前通过警方记录审查。"],
"s104":["What are my responsibilities after the workers arrive?","Apa tanggungjawab saya selepas pekerja tiba?","员工抵达后，我有哪些责任？"],
"s105":["FOMEMA medical check within 30 days (the accommodation address must be verified in the portal first), PLKS issuance, accommodation compliant with Act 446, SOCSO registration and LINDUNG 24 JAM contributions, wages in line with the minimum wage, annual permit renewal through ePL(KS) and annual FOMEMA checks.","Pemeriksaan FOMEMA dalam 30 hari (alamat penginapan mesti disahkan dalam portal terlebih dahulu), pengeluaran PLKS, penginapan mematuhi Akta 446, pendaftaran SOCSO dan caruman LINDUNG 24 JAM, gaji mengikut gaji minimum, pembaharuan permit tahunan melalui ePL(KS) dan pemeriksaan FOMEMA tahunan.","30天内完成 FOMEMA 体检（须先在系统中核实住宿地址）、办理 PLKS、提供符合《446法令》的住宿、SOCSO 登记及 LINDUNG 24 JAM 缴款、按最低工资支付薪金、通过 ePL(KS) 每年更新准证，以及每年进行 FOMEMA 体检。"],
"s106":["If a worker isn't suitable, is there a replacement or guarantee?","Jika pekerja tidak sesuai, ada penggantian atau jaminan?","如果员工不合适，有替换或保证吗？"],
"s107":["Replacement terms are commercial terms between the employer and the agency, and vary case by case. Ask us on <a data-wa=\"greeting\" href=\"#borang\">WhatsApp</a> — we will explain clearly what can and cannot be promised before you decide.","Terma penggantian adalah terma komersial antara majikan dan agensi, dan berbeza mengikut kes. Tanya kami di <a data-wa=\"greeting\" href=\"#borang\">WhatsApp</a> — kami akan terangkan dengan jelas apa yang boleh dan tidak boleh dijanjikan sebelum anda membuat keputusan.","替换条款属于雇主与中介之间的商业条款，视个案而定。请通过 <a data-wa=\"greeting\" href=\"#borang\">WhatsApp</a> 咨询我们 — 在您作决定前，我们会清楚说明哪些可以承诺、哪些不能。"],
"s108":["Is quota approval guaranteed?","Adakah kelulusan kuota dijamin?","配额批准有保证吗？"],
"s109":["No — and be wary of anyone who promises it. KESUMA assesses every complete application against the annual national ceiling, sector eligibility and your local hiring record. Our job is to make sure your application is complete and correct, giving it the best possible chance of approval.","Tidak — dan berhati-hati dengan mana-mana pihak yang menjanjikannya. KESUMA menilai setiap permohonan lengkap mengikut siling kebangsaan tahunan, kelayakan sektor dan rekod pengambilan pekerja tempatan anda. Tugas kami ialah memastikan permohonan anda lengkap dan betul supaya peluang kelulusan paling tinggi.","没有 — 请提防任何作出此类承诺的人。KESUMA 会根据全国年度配额上限、行业资格及您聘请本地员工的记录，评估每一份完整申请。我们的工作是确保您的申请完整无误，争取最高的获批机会。"],
"s110":["Employer enquiry form","Borang pertanyaan majikan","雇主咨询表格"],
"s111":["Fill in this form — sending it opens your WhatsApp with the details already filled in. Or just tap the WhatsApp button.","Isi borang ini — hantar akan membuka WhatsApp anda dengan maklumat yang telah diisi. Atau terus tekan butang WhatsApp.","填写此表格 — 提交后将打开您的 WhatsApp，资料已自动填好。或直接点击 WhatsApp 按钮。"],
"s112":["Or WhatsApp us directly","Atau WhatsApp terus","或直接 WhatsApp 我们"],
"s113":["Your details are used only to answer this enquiry.","Maklumat anda hanya digunakan untuk menjawab pertanyaan ini.","您的资料仅用于回复此次咨询。"],
"s114":["Company name","Nama syarikat","公司名称"],
"s115":["Contact person's name","Nama pegawai untuk dihubungi","联系人姓名"],
"s116":["Contact person's position","Jawatan pegawai","联系人职位"],
"s117":["WhatsApp no.","No. WhatsApp","WhatsApp 号码"],
"s118":["Email","Emel","电子邮件"],
"s119":["Sector","Sektor","行业"],
"s120":["Choose a sector","Pilih sektor","选择行业"],
"s121":["Construction","Pembinaan","建筑"],
"s122":["Plantation","Perladangan","种植"],
"s123":["Agriculture","Pertanian","农业"],
"s124":["Manufacturing","Pembuatan","制造"],
"s125":["Services","Perkhidmatan","服务"],
"s126":["Mining &amp; Quarrying","Perlombongan &amp; Kuari","采矿与采石"],
"s127":["Hotel","Hotel","酒店"],
"s128":["Spa","Spa","水疗"],
"s129":["Golf Club","Kelab Golf","高尔夫俱乐部"],
"s130":["Ports and Stevedoring","Pelabuhan dan Stevedoring","港口及装卸"],
"s131":["Souvenirs (Cenderamata)","Cenderamata (Souvenir)","纪念品 (Cenderamata)"],
"s132":["Other","Lain-lain","其他"],
"s133":["Number of workers needed","Bilangan pekerja diperlukan","所需员工人数"],
"s134":["Choose a range","Pilih julat","选择范围"],
"s135":["Under 10","Bawah 10","10人以下"],
"s136":["10–50","10–50","10–50"],
"s137":["50–100","50–100","50–100"],
"s138":["100–500","100–500","100–500"],
"s139":["Over 500","Lebih 500","500以上"],
"s140":["Exact number (if known)","Bilangan tepat (jika tahu)","具体人数（如已知）"],
"s141":["Positions needed","Jawatan yang diperlukan","所需职位"],
"s142":["Work location (state / site)","Lokasi kerja (negeri / tapak)","工作地点（州 / 工地）"],
"s143":["When workers are needed","Bila pekerja diperlukan","何时需要员工"],
"s144":["Choose","Pilih","请选择"],
"s145":["Immediately","Segera","立即"],
"s146":["1–3 months","1–3 bulan","1–3个月"],
"s147":["3–6 months","3–6 bulan","3–6个月"],
"s148":["Still planning","Masih merancang","仍在规划中"],
"s149":["Worker accommodation already arranged?","Penginapan pekerja telah disediakan?","员工住宿是否已安排？"],
"s150":["Yes","Ya","是"],
"s151":["Not yet","Belum","尚未"],
"s152":["Not sure","Tidak pasti","不确定"],
"s153":["Additional message","Mesej tambahan","补充留言"],
"s154":["Send via WhatsApp","Hantar melalui WhatsApp","通过 WhatsApp 发送"],
"s155":["We handle it, you focus!","Kami urus, anda fokus!","我们处理，您专注！"],
"s156":["Enablly Manpower — a collaboration between Enablly and Agensi Pekerjaan Swasta CKS Sdn Bhd (1101575-V), a JTK &amp; FWCMS licensed private employment agency.","Enablly Manpower — projek kerjasama antara Enablly dan Agensi Pekerjaan Swasta CKS Sdn Bhd (1101575-V), agensi pekerjaan swasta berlesen JTK &amp; FWCMS.","Enablly Manpower — Enablly 与 Agensi Pekerjaan Swasta CKS Sdn Bhd (1101575-V) 合作项目，持有 JTK &amp; FWCMS 执照的私营职业中介。"],
"s157":["Email:","Emel:","电子邮件："],
"s158":["This site is for employers in Malaysia. Quota approval is subject to the decision of KESUMA/JTKSM through FWCMS.","Laman ini adalah untuk majikan di Malaysia. Kelulusan kuota tertakluk kepada keputusan KESUMA/JTKSM melalui FWCMS.","本网站面向马来西亚雇主。配额批准以 KESUMA/JTKSM 通过 FWCMS 作出的决定为准。"],
"s159":["e.g. 012-345 6789","cth. 012-345 6789","例：012-345 6789"],
"s160":["e.g. factory operator, plumber, general worker","contoh: operator kilang, tukang paip, pekerja am","例：工厂操作员、水管工、普通工人"],
"s161":["Main navigation","Navigasi utama","主导航"],
"s162":["Animated sector scenes: Hotel, Construction, Manufacturing, Plantation, Spa and Services","Animasi titik membentuk sektor: Hotel, Pembinaan, Pembuatan, Perladangan, Spa dan Perkhidmatan","行业动画：酒店、建筑、制造、种植、水疗和服务"],
"s163":["Why CKS","Kenapa CKS","为何选择 CKS"],
"s164":["WhatsApp us","WhatsApp kami","WhatsApp 联系我们"],
"wa_greet":["Hello, I'm an employer and would like to ask about hiring foreign workers.","Salam, saya majikan dan ingin bertanya tentang pengambilan pekerja asing.","您好，我是雇主，想咨询聘请外籍员工事宜。"],
"err_req":["Please complete all fields marked *.","Sila lengkapkan semua ruangan bertanda *.","请填写所有标有 * 的栏目。"],
"msg_head":["Employer enquiry — Enablly Manpower","Pertanyaan majikan — Enablly Manpower","雇主咨询 — Enablly Manpower"],
"lang_aria":["Language","Bahasa","语言"],
"scene0":["Hotel","Hotel","酒店"],
"scene1":["Construction","Pembinaan","建筑"],
"scene2":["Manufacturing","Pembuatan","制造"],
"scene3":["Plantation","Perladangan","种植"],
"scene4":["Spa","Spa","水疗"],
"scene5":["Services","Perkhidmatan","服务"]};
  var cur = "en";
  function t(k) { var r = T[k]; return r ? r[LANGS.indexOf(cur)] : ""; }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  function apply(lang) {
    if (LANGS.indexOf(lang) < 0) lang = "en";
    cur = lang;
    var root = document.documentElement;
    root.lang = HTML_LANG[lang];
    document.title = t("title");
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", t("desc"));
    // social preview metadata (crawlers read the static EN values; these follow the visitor's choice)
    [['meta[property="og:title"]', "og_title"], ['meta[name="twitter:title"]', "og_title"],
     ['meta[property="og:description"]', "desc"], ['meta[name="twitter:description"]', "desc"]]
      .forEach(function (m) { var el = document.querySelector(m[0]); if (el) el.setAttribute("content", t(m[1])); });
    each("[data-i18n]", function (el) { el.innerHTML = t(el.getAttribute("data-i18n")); });
    each("[data-i18n-ph]", function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    each("[data-i18n-aria]", function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    each("[data-lang]", function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false"); });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    root.classList.remove("lang-loading");
    var ev;
    try { ev = new CustomEvent("langchange", { detail: { lang: lang } }); }
    catch (e) { ev = document.createEvent("CustomEvent"); ev.initCustomEvent("langchange", false, false, { lang: lang }); }
    document.dispatchEvent(ev);
  }

  window.i18n = { t: t, apply: apply, get lang() { return cur; } };

  each("[data-lang]", function (b) {
    b.addEventListener("click", function () { if (b.getAttribute("data-lang") !== cur) apply(b.getAttribute("data-lang")); });
  });

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  apply(saved || "en");
})();
