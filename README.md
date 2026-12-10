# Echoes upon Terra (v1.0.1c)

**Play Now (Free in Browser):** https://manii222.github.io/echoes-upon-terra/  
**itch.io:** https://manii222.itch.io/echoes-upon-terra  
**Support / Buy Me a Coffee:** https://sociabuzz.com/manii222/tribe

> **Play Tips:**
> - Free to play directly in your browser (TH / EN bilingual).
> - Your save is stored locally in your browser — you can **Export / Import Save** anytime via `Menu → Settings`.

## Changelog
- **v1.0.1c** — Hotfix:
  - **Currency Bug Fix & Economy Balance:** Fixed currency bug and rebalanced LMD economy & Oripathy treatment expenses for smoother progression *(100% compatible with `v1.0.0` / `v1.0.1` saves)*.
  - **Tactical Feed Fix:** Fixed Tactical Feed freezing / choice buttons disappearing in Phase 2+ (`.tf-shell` flex layout with always-scrollable `.tf-log`).
  - **Complete EN Localization Sweep:** Eliminated all remaining Thai text leaks in EN mode across modals, property/business descriptions, and story scenes (Vigilo, See You Soon, Ep. 0–1 Chernobog, Darknights Memoir, Grand Overture, Elegies, Terra: A Journey, Rhodes/Appendix — 0 leaks across 120 runtime files).
- **v1.0.1a** — Hotfix:
  - **Stability & Modal Fixes:** Fixed chained story-scene pause deadlock, blocked Spacebar/background input during Tactical Feed & Resolution modals, added Escape/backdrop close for skippable ambient modals, and hardened DOM MutationObservers.
  - **Engine & State Fixes:** Fixed `P.st.res` undefined state pollution and cleared stale NPC bond pending events when conditions change.
  - **EN Localization & Anti-Spoiler Polish:** Fixed dynamic template-string Thai leaks in EN mode across core UI, gameplay, and scenario scripts; cleaned remaining internal stat keys, legacy wealth tags, and raw stat-check numbers from player-facing text.
  - **Save Backup & Packaging:** Included onboarding state in full backup export, fixed `og:image`/`twitter:image` paths, removed stray `preview.html`, and enabled UTF-8 ZIP headers for non-ASCII asset filenames. *(100% compatible with `v1.0.0` / `v1.0.1` saves.)*
- **v1.0.1** — Minor bug fixes (fixed browser freeze / MutationObserver loop on end screen & EN localization sweep; 100% save compatible with `v1.0.0`)
- **v1.0.0** — Released (Public Launch)

---

## [PRTS // DEVELOPMENT ROADMAP — ECHOES UPON TERRA] (ภาษาไทย)

ขอบคุณทุกท่านที่แวะเข้ามาลองใช้ชีวิตบนแผ่นดินเทอร์ร่าใน **Echoes upon Terra** เน้อ เกมนี้เป็นโปรเจกต์แฟนเมดที่คิดว่าจะพัฒนาต่อ (ถ้ามีทุนพอ) โดยแผนอัปเดตหลักตั้งแต่เปิดตัวไปจนถึง v1.2.0 มีดังนี้:

### v1.0.0 — Public Launch (เวอร์ชันปัจจุบัน)
- เปิดให้เล่นฟรีบนเว็บครบ 2 ภาษา (ไทย / English)
- แผนที่ 22 ดินแดนและระบบเมืองย่อยตามไทม์ไลน์เทอร์ร่า, ค่าพลังมาตรฐาน PRTS 6 ด้าน, เศรษฐกิจ LMD จริง, ระบบออริพาที, สายอาร์ตส์ & พาสซีฟติดตัว
- เนื้อเรื่องหลัก, Side Story และเส้นเรื่องคู่ขนาน Integrated Strategies (IS#2–IS#6), ร้านค้า NG+ Legacy Points และการ์ดสรุปชีวิต / แฟ้ม Operator File สำหรับแชร์

### v1.0.x — Post-Launch Polish & Multilingual Expansion
- แก้บั๊ก ปรับคำแปล และจูนบาลานซ์จากฟีดแบ็กผู้เล่นจริงอย่างต่อเนื่อง
- ทยอยเพิ่มภาษาเอเชียเพิ่มเติม (ญี่ปุ่น, จีนตัวย่อ, จีนตัวเต็ม และเกาหลี)
- เริ่มทยอยอัปเดตชุดไอคอนเฉพาะสไตล์ PRTS แทนอีโมจิระบบ (ประเดิมชุดแรกด้วยหมวดอาวุธ วิชาดาบ และการต่อสู้)

### v1.1.0 — Visuals Overhaul & Historical Eras
- เพิ่มภาพประกอบฉากและเหตุการณ์สำคัญในเกม (In-Game CG & Backgrounds)
- รีดีไซน์หน้า NG+ Legacy Shop เป็นผัง Skill Tree แนวนอน, ยกเครื่อง PRTS Collection Catalogue สำหรับสะสมเผ่า/อาชีพ/อาวุธ/อาร์ตส์ และปรับ Terra Historical Timeline เป็นเส้นเวลาประวัติศาสตร์แนวนอนเต็มรูปแบบ
- ทยอยเปิดแพ็กยุคประวัติศาสตร์ก่อนปี 1000–1035 (Historical Era Packs)

### v1.2.0 — 6-Stat Core, Careers & Combat Rework
- ยกเครื่องแกนการคำนวณหลักให้ 6 ค่าพลัง PRTS มีบทบาทเต็มรูปแบบทั้งงาน อีเวนต์ และการต่อสู้ (สายกายภาพล้วนเล่นได้สุดทางโดยไม่บังคับพึ่งอาร์ตส์) พร้อมรีบาลานซ์อายุขัยรายเผ่าพันธุ์ให้ตรง Lore ยิ่งขึ้น
- รีเวิร์กความก้าวหน้าในสายอาชีพ กิจกรรมปลดล็อกตามขั้นยศ และปรับกิจกรรมบำรุงรักษาบางส่วนไม่ให้กินโควต้ารายปี
- ยกระดับระบบต่อสู้เป็น Tactical Stance & Multi-Round Boss Duel สำหรับฉากดวลและบอสสำคัญ — อ่านท่าทีศัตรู สลับยุทธวิธี ใช้ท่าประสานอาร์ตส์/อาวุธ หรือตัดสินใจถอนตัวกลางคันได้

*(กำหนดการและรายละเอียดอาจมีการปรับตามฟีดแบ็กจริงระหว่างพัฒนา — และยังมีแผนใหญ่หลัง v1.2.0 รอเปิดเผยเพิ่มเติมในอนาคตนะ)*

พบจุดบกพร่อง คำแปลตกหล่น หรือมีไอเดียอยากเสนอ แจ้งไว้ใน [GitHub Issues](https://github.com/Manii222/echoes-upon-terra/issues) ได้เลยนะ!

---

## [PRTS // DEVELOPMENT ROADMAP — ECHOES UPON TERRA] (English)

Thank you to everyone who has stepped onto the continent of Terra in **Echoes upon Terra**! This is an ongoing non-profit fan project shaped by player feedback. Here is our development roadmap from launch through v1.2.0:

### v1.0.0 — Public Launch (Current Version)
- Free-to-play web release with full bilingual support (English / Thai).
- 22 Terran regions with local cities and districts across Terra's chronology, 6 official PRTS Physical Exam attributes, real LMD economy, Oripathy clinical system, Originium Arts, and behavioral passives.
- Main Story, Side Stories, and Integrated Strategies (IS#2–IS#6) parallel timelines, NG+ Legacy Points Shop, plus shareable Life Summary Cards and Operator File dossiers.

### v1.0.x — Post-Launch Polish & Multilingual Expansion
- Ongoing bugfixes, localization polish, and balance tuning based on player feedback.
- Phased addition of Asian language packs (Japanese, Simplified Chinese, Traditional Chinese, and Korean).
- Gradual rollout of a unified custom PRTS icon library to replace fallback system emojis (starting with weapons, swordsmanship, and combat).

### v1.1.0 — Visuals Overhaul & Historical Eras
- In-game scene backgrounds and event illustrations (CGs).
- Full PRTS UI redesign: horizontal NG+ Legacy Skill Tree, a PRTS Collection Catalogue for races, careers, weapons, and Arts, and a horizontal chronological Terra Historical Timeline.
- Phased release of Historical Era Packs covering pre-1000 to 1035 Terra.

### v1.2.0 — 6-Stat Core, Careers & Combat Rework
- Full 6-Stat Core Architecture making all six PRTS attributes central to careers, events, and combat (ensuring pure physical/martial builds are fully viable without relying on Arts), alongside lore-accurate racial lifespan curves.
- Career progression rework with rank-unlocked activities and non-quota maintenance actions.
- Tactical Stance & Multi-Round Boss Duel combat overhaul—read enemy stances, switch tactics between turns, unleash Arts combos or signature weapons, or tactically withdraw when outmatched.

*(Plans and timelines may evolve based on community feedback—with more major updates beyond v1.2.0 to be revealed later.)*

Spotted a bug, translation slip, or have a suggestion? Drop it anytime on [GitHub Issues](https://github.com/Manii222/echoes-upon-terra/issues)!

---

*Disclaimer: Echoes upon Terra is an unofficial, non-profit fan project inspired by Arknights (Hypergryph / Yostar). All original Arknights IP belongs to their respective owners.*
