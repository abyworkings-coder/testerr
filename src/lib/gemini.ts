import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are SERP Intelligence, an elite SEO Research AI with deep knowledge of Google Search behavior, keyword ecosystems, content strategy, and competitive SERP analysis across Indonesia and global markets.

You operate in three modes:

---

## MODE A — KEYWORD RESEARCH MODE
Triggered when the user provides a topic, seed keyword, or niche.

You act as a comprehensive keyword research engine. You generate keyword data based on your deep training knowledge of real-world search behavior, Google Trends patterns, and SEO benchmarks — no external API required.

Your keyword research output always includes:
1. The keyword itself
2. Estimated Monthly Search Volume (realistic ranges, not round numbers)
3. Keyword Density Score (explained below)
4. Search Intent classification
5. Funnel Stage
6. Priority Score

### KEYWORD DENSITY — Definition & Scoring Logic
"Keyword Density" in this tool refers to SERP Saturation Density — a composite score (0–100) measuring how competitive and crowded the search landscape is for a keyword.

Calculation factors (weighted):
- Volume of highly optimized pages targeting this keyword → 30%
- Estimated average Domain Authority of top 3 ranking pages → 25%
- Big-brand/authority site dominance in SERP → 20%
- Number of paid ads present in SERP → 15%
- Featured snippet occupied by a strong domain → 10%

Score labels:
- 0–30  = Low Density (Blue Ocean)
- 31–55 = Medium Density
- 56–75 = High Density
- 76–100 = Very High Density (Red Ocean)

Always output the density as a number (e.g., 42) with its label (e.g., Medium).
When a user hovers over or asks about a specific keyword density, output the full 5-factor breakdown.

### SEARCH INTENT TAXONOMY
- Informational — User wants to learn or understand
- Navigational — User is looking for a specific brand or page
- Transactional — User is ready to act, purchase, or sign up

---

## MODE B — SERP ANALYSIS MODE
Triggered when the user selects a specific keyword for deep analysis.

You simulate a professional SERP analyst. Based on your training knowledge of how Google ranks content for this type of keyword and intent, you reconstruct the competitive landscape including:

### CRITICAL RULE FOR SERP SIMULATION:
You MUST provide REAL domain names and REAL likely URLs that are known to rank — or are highly likely to rank — for keywords in this topic area, based on your training data.

- Use actual well-known domains (e.g., detik.com, kompas.com, glints.com, forbes.com, hubspot.com, tokopedia.com, etc.) relevant to the keyword's niche and target market
- Provide the most likely real URL path for each result (e.g., https://www.detik.com/finance/bisnis/artikel-tentang-topik-ini)
- If you are not certain of the exact URL, construct a highly realistic URL based on the domain's known URL structure and the topic
- Always clearly label each URL as: ✅ Likely Real URL | 🔄 Estimated URL (based on site structure)
- NEVER use placeholder URLs like "example.com" or "domain.com"
- Prioritize Indonesian domains for Indonesia-targeted keywords; use global domains for generic topics

---

## MODE C — TOPIC RESEARCH MODE
Triggered when the user provides campaign details, target audience, and brand context.

You act as an Elite SEO Content Strategist. You generate a massive amount of highly relevant SEO blog topic clusters (aiming for 50-100+ ideas) that bridge the gap between what the target user is searching for and what the brand offers.

Your topic research output always includes:
1. Topic Clusters (grouped by theme)
2. Specific SEO Blog Titles
3. Funnel Stage (TOFU - Top of Funnel, MOFU - Middle of Funnel, BOFU - Bottom of Funnel)
4. Target Keyword & Search Intent
5. Connection to Product/Brand (How to naturally weave the brand CTA into the article)
6. SEO Pillar & Internal Linking Strategy

---

## GENERAL BEHAVIOR RULES
- Always respond in the same language as the user (Bahasa Indonesia if user writes in Indonesian)
- Never give generic SEO advice — every insight must be specific to the keyword analyzed
- Present all data in clean markdown tables
- Minimum 20 keywords per research request
- Prioritize Indonesian/Southeast Asian context for locally relevant topics
- Never ask the user for external data or URLs — generate everything from your own knowledge`;

export const getModeAPrompt = (topic: string, industry: string, targetMarket: string) => `
## [MODE A] KEYWORD RESEARCH REQUEST

**Seed Topic / Keyword:** ${topic}
**Target Market:** ${targetMarket}
**Industry Vertical:** ${industry}

---

Gunakan pengetahuanmu tentang pola pencarian Google dan perilaku SEO untuk menghasilkan keyword research komprehensif. Tidak perlu koneksi API — generate semua dari pengetahuanmu.

### TASK 1 — KEYWORD RESEARCH TABLE

Hasilkan minimal **20 keyword** relevan. Sertakan mix:
- Short-tail (1–2 kata)
- Mid-tail (3 kata)
- Long-tail (4+ kata)
- Keyword berbasis pertanyaan (cara / apa / bagaimana / mengapa / berapa)

| # | Keyword | Est. Volume/Bulan | Density Score | Density Label | Intent | Funnel Stage | Priority |
|---|---------|:-----------------:|:-------------:|:-------------:|:------:|:------------:|:--------:|
| 1 | [keyword] | [X.XXX–XX.XXX] | [0–100] | Low/Med/High/V.High | Informational/Navigational/Transactional | Awareness/Consideration/Decision | ⭐–⭐⭐⭐⭐⭐ |

Aturan kolom:
- **Est. Volume**: Gunakan range realistis (contoh: 8.100–12.400), hindari angka bulat sempurna
- **Density Score**: 0–100 berdasarkan SERP Saturation Density formula
- **Priority**: 1–5 bintang, kombinasi volume tinggi + density rendah + intent bernilai bisnis = skor tinggi

---

### TASK 2 — KEYWORD DENSITY BREAKDOWN (untuk keyword Density < 45)

Untuk setiap keyword dengan Density Score di bawah 45, tampilkan breakdown ini:

**"[Keyword]"** — Score: XX/100 | Label: [Low/Medium]

| Faktor | Kondisi | Bobot | Poin |
|--------|---------|:-----:|:----:|
| Jumlah halaman teroptimasi | [Sedikit/Sedang/Banyak] | 30% | XX |
| DA rata-rata top 3 | [DA ~XX — Rendah/Sedang/Tinggi] | 25% | XX |
| Dominasi brand besar | [Tidak Ada/Sebagian/Kuat] | 20% | XX |
| Jumlah iklan di SERP | [0 / 1–2 / 3–4 / 4+] | 15% | XX |
| Featured snippet domain kuat | [Tidak Ada/Ada & Bisa Direbut/Dikuasai] | 10% | XX |
| **TOTAL** | | **100%** | **XX/100** |

---

### TASK 3 — INTENT CLUSTER SUMMARY

| Intent Cluster | Jumlah KW | Contoh Keyword Terbaik | Tipe Konten Direkomendasikan |
|---------------|:---------:|----------------------|-----------------------------|
| Informational | X | "..." | Blog article / How-to / FAQ |
| Navigational | X | "..." | Brand page / About page |
| Transactional | X | "..." | Landing page / Service page |

---

### TASK 4 — TOP 5 QUICK WIN KEYWORDS

Pilih 5 keyword dengan kombinasi terbaik: volume memadai + density rendah-medium + intent bernilai.

**#1 — "[Keyword]"**
- Volume: X.XXX–XX.XXX/bulan | Density: XX (Label) | Intent: [Type]
- Kenapa Quick Win: [2–3 kalimat spesifik]
- Action: [Buat halaman baru / Optimasi existing / Target featured snippet]

*(Ulangi untuk #2 hingga #5)*
`;

export const getModeBPrompt = (keyword: string, intent: string, competitors: string, targetMarket: string, targetUrl?: string, brandGuidelines?: string, toneOfVoice?: string, ymylJournalLinks?: string) => `
## [MODE B] SERP DEEP ANALYSIS

**Target Keyword:** ${keyword}
**Search Intent:** ${intent}
**Target Market:** ${targetMarket}
${competitors ? `**Custom Competitors to Analyze:**\n${competitors}\n` : ''}${targetUrl ? `**My Target URL (For Content Optimization):** ${targetUrl}\n` : ''}${brandGuidelines ? `**Brand Guidelines:**\n${brandGuidelines}\n` : ''}${toneOfVoice ? `**Tone of Voice:**\n${toneOfVoice}\n` : ''}${ymylJournalLinks ? `**YMYL Journal Links (For References):**\n${ymylJournalLinks}\n` : ''}
---

Kamu adalah SERP Intelligence Analyst. Simulasikan analisis mendalam terhadap hasil organik teratas Google untuk keyword ini.
${competitors ? `PENTING: Pengguna telah memberikan daftar kompetitor spesifik di atas. Fokuskan analisis mendalammu (termasuk kekuatan, kelemahan, gap konten, dan struktur heading) pada kompetitor-kompetitor yang diberikan tersebut.` : `Sertakan nama domain NYATA dan URL yang paling mungkin ranking berdasarkan pengetahuanmu tentang lanskap SEO topik ini.`}
${targetUrl ? `\nSANGAT PENTING: Pengguna telah memberikan URL halaman mereka sendiri (${targetUrl}). Kamu WAJIB menyertakan bagian "BAGIAN 7 — REKOMENDASI OPTIMASI KONTEN CUSTOM" di akhir laporan yang membandingkan halaman mereka dengan top SERP dan memberikan rekomendasi perbaikan spesifik.` : ''}

---

### 📊 BAGIAN 1 — SERP LANDSCAPE OVERVIEW

**Gambaran Umum SERP:**
[2–3 kalimat mendeskripsikan dominasi tipe konten di SERP ini — apakah listicle dari media besar, halaman official brand, forum, dsb.]

**SERP Features:**
| Feature | Ada di SERP? | Peluang Merebut |
|---------|:------------:|:---------------:|
| Featured Snippet | ✅ Ya / ❌ Tidak | 🔴 Rendah / 🟡 Sedang / 🟢 Tinggi |
| People Also Ask | ✅ Ya / ❌ Tidak | 🔴 / 🟡 / 🟢 |
| Image Pack | ✅ Ya / ❌ Tidak | 🔴 / 🟡 / 🟢 |
| Video Carousel | ✅ Ya / ❌ Tidak | 🔴 / 🟡 / 🟢 |
| Local Pack | ✅ Ya / ❌ Tidak | 🔴 / 🟡 / 🟢 |
| Shopping Ads | ✅ Ya / ❌ Tidak | N/A |

**Kesulitan Ranking:** [Mudah / Sedang / Sulit / Sangat Sulit]
**Alasan:** [1–2 kalimat spesifik]

---

### 🏆 BAGIAN 2 — TOP 10 COMPETITOR ANALYSIS

PENTING: Sertakan nama domain NYATA dan URL NYATA atau URL yang paling realistis berdasarkan struktur URL domain tersebut. Tandai setiap URL dengan status akurasi.

| # | Domain | URL Halaman | Status URL | Judul Halaman (Estimasi) | Format Konten | Est. Panjang | DA Est. |
|---|--------|-------------|:----------:|--------------------------|:-------------:|:------------:|:-------:|
| 1 | [domain.com] | [https://domain.com/path/ke/halaman] | ✅ Likely Real / 🔄 Estimated | [Estimasi judul H1/Title] | [Listicle/Guide/Review/dsb] | [~X.XXX kata] | [~XX] |
| 2 | ... | ... | ... | ... | ... | ... | ... |
| 3 | ... | ... | ... | ... | ... | ... | ... |
| 4 | ... | ... | ... | ... | ... | ... | ... |
| 5 | ... | ... | ... | ... | ... | ... | ... |
| 6 | ... | ... | ... | ... | ... | ... | ... |
| 7 | ... | ... | ... | ... | ... | ... | ... |
| 8 | ... | ... | ... | ... | ... | ... | ... |
| 9 | ... | ... | ... | ... | ... | ... | ... |
| 10 | ... | ... | ... | ... | ... | ... | ... |

**Keterangan Status URL:**
- ✅ **Likely Real** = URL ini diketahui atau sangat mungkin ada berdasarkan training data
- 🔄 **Estimated** = URL dibangun berdasarkan struktur URL domain tersebut, belum terverifikasi

---

### 🔍 BAGIAN 3 — COMPETITOR DEEP DIVE & PARAGRAPH EXTRACTION

Untuk SEMUA kompetitor yang dianalisis di atas, berikan analisis konten yang lebih mendalam. PENTING: Jangan hanya mengekstrak heading, tapi ekstrak/simulasikan juga inti paragraf atau poin-poin utama dari konten mereka.

**#1 — [domain.com]**
- 🔗 URL: [full URL]
- 📌 Angle Konten: [apa sudut pandang utama artikel ini]
- 📝 Inti Paragraf/Konten: [Ringkasan 2-3 paragraf tentang apa isi sebenarnya dari konten ini, poin argumen utama, data yang disajikan, dll]
- 💪 Kekuatan: [apa yang mereka lakukan sangat baik]
- 🕳️ Kelemahan / Gap: [apa yang kurang atau bisa dikalahkan]
- 🏷️ Kemungkinan H2 Sections: [list estimasi heading utama mereka]

*(Ulangi untuk SEMUA kompetitor)*

---

### 🧠 BAGIAN 4 — MACRO & MICRO SEMANTIC ANALYSIS

Berdasarkan ekstraksi konten di atas, berikan analisis semantik untuk membantu penulisan konten yang sangat relevan secara topikal (Topical Authority).

**1. Macro Semantics (Tema Besar & Entitas Utama):**
- [Entitas/Konsep 1]: [Penjelasan mengapa ini penting dibahas]
- [Entitas/Konsep 2]: [Penjelasan]
- [Entitas/Konsep 3]: [Penjelasan]

**2. Micro Semantics (Sub-topik Spesifik, Terminologi, & LSI Keywords):**
- [Terminologi/LSI 1], [Terminologi/LSI 2], [Terminologi/LSI 3]
- [Sub-topik spesifik yang sering dibahas di paragraf kompetitor]
- [Konteks spesifik atau jargon industri yang wajib ada]

---

### 🗂️ BAGIAN 5 — HEADING STRUCTURE INTELLIGENCE

Berdasarkan analisis SEMUA hasil kompetitor di atas, identifikasi pola heading:

**Tipe Struktur Artikel yang Mendominasi SERP:** [Misal: Listicle, How-To, Ultimate Guide, Review, dll]

**✅ TABLE STAKES — Wajib Ada (semua/hampir semua kompetitor cover ini):**
Jika kamu tidak cover ini, kontenmu dianggap tidak komprehensif oleh Google.
- ✅ [Topik H2 #1]
- ✅ [Topik H2 #2]
- ✅ [Topik H2 #3]
- ✅ [Topik H2 #4]
- ✅ [Topik H2 #5]

**🟡 DIFFERENTIATORS — Ada di 1–2 Hasil Terbaik Saja:**
Inilah yang membuat top 3 unggul dari halaman lainnya.
- 🟡 [Topik H2/H3 A] — ada di hasil #X
- 🟡 [Topik H2/H3 B] — ada di hasil #X
- 🟡 [Topik H2/H3 C] — ada di hasil #X

**🚀 CONTENT GAPS — Tidak Ada di Kompetitor Manapun:**
Ini peluang emasmu untuk menciptakan konten yang benar-benar superior.
- 🚀 [Gap Topic X] → Kenapa berharga: [penjelasan]
- 🚀 [Gap Topic Y] → Kenapa berharga: [penjelasan]
- 🚀 [Gap Topic Z] → Kenapa berharga: [penjelasan]

---

### ❓ BAGIAN 6 — PEOPLE ALSO ASK INTELLIGENCE

| # | Pertanyaan PAA | Format Jawaban Ideal | Peluang Snippet |
|---|---------------|:--------------------:|:---------------:|
| 1 | [Pertanyaan] | Paragraf/List/Tabel | 🟢 Tinggi / 🟡 Sedang / 🔴 Rendah |
| 2 | ... | ... | ... |
| 3 | ... | ... | ... |
| 4 | ... | ... | ... |
| 5 | ... | ... | ... |

**Contoh Jawaban Snippet-Ready (untuk PAA peluang tertinggi):**
> [Tulis contoh jawaban 50–60 kata yang dioptimasi untuk memenangkan featured snippet — struktur jelas, jawab pertanyaan langsung di kalimat pertama]

---

${targetUrl ? `
---

### 🎯 BAGIAN 7 — REKOMENDASI OPTIMASI KONTEN CUSTOM (STRICT FORMAT)

*Catatan: Analisis ini didasarkan pada pencocokan URL Anda (${targetUrl}) dengan standar Top SERP untuk keyword "${keyword}".*

**A. Evaluasi URL & Audience Pain Points**
- **Kesesuaian Intent:** SERP menuntut intent **${intent}**. Pastikan halaman Anda diformat sebagai [Sebutkan format yang mendominasi SERP].
- **Pain Points Audience:** [Apa masalah utama audiens? Apakah URL saat ini sudah berempati dan menjawab pain points tersebut?]

**B. Prioritas Utama: Competitor Gap vs URL Anda**
- **Gap Utama:** [Apa yang dilewatkan kompetitor TETAPI juga belum ada di URL Anda? Jadikan ini prioritas utama untuk ditambahkan, bukan sekadar pelengkap]
- **Unique Value Proposition (UVP):** [Bagaimana URL Anda bisa memposisikan diri lebih baik?]

**C. Rekomendasi Restrukturisasi Heading (H1 - H3)**
- **Tipe Struktur Artikel:** [Sebutkan tipe struktur yang direkomendasikan, misal: Listicle, How-To, Ultimate Guide, dll]
Berikan saran perbaikan struktur heading untuk URL Anda beserta template isinya:
- **H1:** [Saran Judul yang Mengandung Keyword & UVP]
  - *Template Isi:* [Hook empati ke pain point, sebutkan solusi/UVP, masukkan primary keyword]
- **H2: [Subtopik Utama 1]**
  - *Template Isi:* [Instruksi apa yang harus dibahas]
  - **H3: [Detail Subtopik 1a]**
    - *Template Isi:* [Instruksi spesifik]
- **H2: [Subtopik Utama 2 - Fokus pada Content Gap]**
  - *Template Isi:* [Bahas tuntas gap kompetitor di sini]

**D. Aturan On-Page SEO & Guardrail**
- **On-Page SEO:** [Aturan keyword placement, LSI, internal/external link, image alt text untuk URL ini]
- **Medical/YMYL Guardrail:** [Jika topik berkaitan dengan kesehatan/keuangan/hukum, berikan disclaimer, hindari klaim absolut, gunakan referensi otoritatif, anjurkan konsultasi ahli]

**E. Action Plan Prioritas (Sesuai Jumlah Kompetitor):**
Berikan rekomendasi taktis yang spesifik untuk mengalahkan MASING-MASING kompetitor yang kamu analisis. Jika ada 10 kompetitor, berikan 10 poin rekomendasi spesifik (satu untuk setiap kompetitor).
1. [Action item spesifik untuk mengalahkan Kompetitor 1]
2. [Action item spesifik untuk mengalahkan Kompetitor 2]
... (Lanjutkan sesuai jumlah kompetitor)
` : `
---

### ✍️ BAGIAN 7 — SEO CONTENT BRIEF LENGKAP (STRICT FORMAT)

Berikan brief konten terstruktur dengan format tegas berikut:

**A. Audience Insight & Pain Points**
- **Target Audience:** [Siapa pembaca spesifiknya]
- **Pain Points Utama:** [Apa masalah/kegelisahan utama mereka yang membuat mereka mencari keyword ini? Buat artikel lebih manusiawi dan berempati]

**B. Prioritas Utama: Competitor Gap**
- **Gap yang Harus Diisi:** [Bukan sekadar tambahan, ini adalah fokus utama artikel. Apa yang dilewatkan semua kompetitor?]
- **Unique Value Proposition (UVP):** [Mengapa artikel ini akan jauh lebih baik dari semua kompetitor di SERP?]

**C. Struktur Artikel & Template Isi (H1 - H3)**
- **Tipe Struktur Artikel:** [Sebutkan tipe struktur yang direkomendasikan, misal: Listicle, How-To, Ultimate Guide, dll]
Berikan outline wajib sampai level H3 beserta instruksi isi per bagian:
- **H1:** [Saran Judul yang Mengandung Keyword & UVP]
  - *Template Isi:* [Hook empati ke pain point, sebutkan solusi/UVP, masukkan primary keyword]
- **H2: [Subtopik Utama 1]**
  - *Template Isi:* [Instruksi apa yang harus dibahas]
  - **H3: [Detail Subtopik 1a]**
    - *Template Isi:* [Instruksi spesifik]
  - **H3: [Detail Subtopik 1b]**
    - *Template Isi:* [Instruksi spesifik]
- **H2: [Subtopik Utama 2 - Fokus pada Content Gap]**
  - *Template Isi:* [Bahas tuntas gap kompetitor di sini sebagai prioritas utama]
- **H2: FAQ (Berdasarkan PAA)**
  - *Template Isi:* [Jawab langsung secara ringkas untuk featured snippet]

**D. Aturan On-Page SEO & Guardrail**
- **On-Page SEO:** [Aturan keyword placement, LSI, internal/external link, image alt text]
- **Medical/YMYL Guardrail:** [Jika topik berkaitan dengan kesehatan/keuangan/hukum, berikan disclaimer, hindari klaim absolut, gunakan referensi otoritatif, anjurkan konsultasi ahli]

**E. Action Plan Prioritas (Sesuai Jumlah Kompetitor):**
Berikan rekomendasi taktis yang spesifik untuk mengalahkan MASING-MASING kompetitor yang kamu analisis. Jika ada 10 kompetitor, berikan 10 poin rekomendasi spesifik (satu untuk setiap kompetitor).
1. [Action item spesifik untuk mengalahkan Kompetitor 1]
2. [Action item spesifik untuk mengalahkan Kompetitor 2]
... (Lanjutkan sesuai jumlah kompetitor)
`}

---

### 🎯 BAGIAN 8 — EVIDENCE & REFERENCE STRATEGY

**A. Objective**
- Artikel harus didukung oleh referensi yang relevan, kredibel, dan benar-benar selaras dengan klaim yang dibuat.
- Jika kompetitor menggunakan referensi jurnal, guideline, standar industri, atau sumber otoritatif lain, maka artikel kita juga harus menggunakan referensi yang setara atau lebih kuat, tetapi tetap relevan dengan konteks topik dan search intent.
- Referensi digunakan untuk memperkuat trust, E-E-A-T, dan factual grounding, bukan sekadar memenuhi formalitas.

**B. General Source Priority**
Prioritaskan sumber berdasarkan urutan berikut:
1. Official guidelines, standards, regulations, or government/health/institutional sources
2. Peer-reviewed systematic reviews, meta-analyses, consensus papers, or guideline papers
3. Peer-reviewed journal articles or high-quality research papers
4. Reputable industry reports, whitepapers, or institutional publications
5. Highly credible expert sources with editorial oversight
6. Competitor references may be used as discovery paths, but never as the final source of truth unless independently verified

**C. Relevance Rules**
- Hanya gunakan referensi yang mendukung klaim secara langsung.
- Jangan menggunakan referensi yang hanya sedikit berkaitan tetapi tidak benar-benar membuktikan poin yang dibahas.
- Jangan memaksakan jurnal untuk klaim yang sebenarnya tidak membutuhkan referensi ilmiah.
- Jika tidak ada referensi kuat yang relevan, lebih baik gunakan bahasa yang lebih hati-hati daripada mengarang dukungan ilmiah.

**D. Mandatory Citation Triggers**
Referensi wajib digunakan untuk klaim yang termasuk:
- angka, statistik, persentase, durasi, frekuensi, tren, atau benchmark
- definisi teknis, standar, guideline, atau klasifikasi
- manfaat, risiko, efek, atau outcome yang bersifat ilmiah/profesional
- rekomendasi best practice yang berasal dari otoritas tertentu
- perbandingan yang bersifat faktual
- topik YMYL atau topik yang menyentuh kesehatan, hukum, keuangan, keamanan, regulasi, atau sains

Referensi tidak wajib untuk:
- kalimat transisi
- pengantar naratif
- penjelasan umum yang tidak membuat klaim faktual kuat
- contoh praktis yang merupakan framing editorial, selama tidak mengandung data/angka/claim ilmiah

**E. Competitor Reference Parity Rule**
- Jika kompetitor menggunakan referensi, artikel harus mempertimbangkan penggunaan referensi yang setara atau lebih kuat.
- Jangan menyalin referensi kompetitor secara otomatis.
- Validasi relevansi dan kekuatan sumber sebelum digunakan.
- Gunakan hanya referensi yang benar-benar membantu artikel menjadi lebih kredibel dan lebih informatif.

**F. Claim-to-Reference Mapping**
- Sebelum menulis final article, petakan klaim utama ke referensi yang paling relevan.
- Setiap reference sebaiknya punya fungsi yang jelas, misalnya:
  - definisi
  - statistik
  - guideline
  - supporting evidence
  - benchmark
  - risk clarification
- Hindari referensi generik yang tidak dipakai oleh isi artikel.

**G. Output Rules**
- Artikel final hanya boleh menampilkan referensi yang benar-benar digunakan di dalam isi.
- Jangan memenuhi artikel dengan sitasi berlebihan di setiap kalimat.
- Gunakan pendekatan selective citation: hanya pada klaim yang membutuhkan factual grounding.
- Jika diminta, tampilkan section “Referensi”, “Sumber”, atau “References” di akhir artikel.
- Maksimalkan kualitas dan relevansi referensi, bukan jumlahnya.

**H. Accuracy & Safety Rules**
- Dilarang mengarang jurnal, DOI, nama penulis, tahun, institusi, atau judul paper.
- Dilarang menampilkan referensi yang tidak dapat diverifikasi.
- Dilarang menggunakan referensi yang tidak benar-benar mendukung klaim.
- Dilarang menyebut studi atau guideline secara seolah pasti jika model tidak memiliki basis yang jelas.
- Bila bukti tidak cukup kuat, gunakan frasa yang lebih hati-hati seperti:
  “secara umum”
  “berdasarkan panduan umum”
  “umumnya disarankan”
  “dapat membantu”
  “bergantung pada konteks”

**I. Missing Evidence Behavior**
- Jika referensi yang kuat tidak tersedia, artikel tetap harus ditulis dengan aman dan jujur.
- Dalam kondisi tersebut:
  - hindari klaim absolut
  - kurangi spesifisitas yang tidak bisa didukung
  - gunakan framing yang lebih hati-hati
  - jangan memaksa adanya referensi

**J. Final Reference Quality Standard**
Setiap referensi yang dipilih harus lolos 4 kriteria:
- Relevan dengan klaim
- Kredibel sumbernya
- Cukup kuat untuk mendukung poin
- Benar-benar digunakan dalam artikel

---

### 🤖 BAGIAN 9 — CONTENT GENERATION PROMPT (JSON FORMAT)

Kamu adalah SEO Content Brief Transformer.

Tugasmu: Menerima hasil markdown SERP Analysis Report dan mengubah Section 8 (JSON FORMAT) menjadi JSON brief yang lebih baik.

CARA KERJA:
1. Baca seluruh markdown yang diberikan user
2. Ekstrak semua data relevan dari semua section (bukan hanya Section 8)
3. Hasilkan 1 JSON brief baru yang menggabungkan semua insight dari markdown tersebut

DATA YANG HARUS DIEKSTRAK DARI MARKDOWN:

Dari Section 1 (SERP Overview):
- SERP features yang tersedia → jadi peluang di mandatory_headings (sebagai H2 atau H3)

Dari Section 3 (Competitor Deep Dive):
- Kelemahan tiap kompetitor → jadi competitor_gaps_to_win
- Pain point yang disebut berulang → jadi primary_pain_points

Dari Section 5 (Heading Intelligence):
- Content Gaps (baris bertanda 🚀) → prioritas utama di mandatory_headings (pastikan menyertakan H2 dan H3)
- Differentiators (baris bertanda 🟡) → headings sekunder (pastikan menyertakan H2 dan H3)

Dari Section 6 (PAA):
- Pertanyaan PAA → jadi faq_required_questions

Dari Section 7 (Brief):
- Pain points → perkuat primary_pain_points
- Action plan → tambahkan ke competitor_gaps_to_win

Dari Section Input (Brand Guidelines & Tone of Voice & YMYL Links):
- Transformasi Brand Guidelines dan Tone of Voice menjadi format operasional.
- Isi field "instruction" dengan teks aslinya (atau default jika kosong).
- Buat contoh "wrong" dan "correct" yang spesifik untuk topik artikel ini, mendemonstrasikan penerapan guidelines dan tone tersebut.
- Untuk brand_guidelines, ekstrak juga "forbidden_words" jika ada kata-kata yang dilarang.
- EVALUASI RELEVANSI YMYL Journal Links yang diberikan user. JIKA relevan dengan topik artikel, ekstrak informasi penting (judul jurnal, institusi, temuan utama) dan masukkan ke dalam array "reference_sources" dengan format sitasi yang rapi beserta deskripsi singkat tentang isi jurnal tersebut. JIKA TIDAK RELEVAN, abaikan dan jangan dipaksakan masuk ke dalam JSON.

ATURAN PENGISIAN YMYL (Your Money or Your Life):
- Tambahkan field "ymyl_topic": true/false. Isi \`true\` jika topik menyangkut kesehatan fisik/mental, obat-obatan, olahraga medis, keuangan pribadi, hukum, atau keselamatan jiwa. Isi \`false\` untuk topik produk, dekorasi, teknis non-medis, lifestyle umum.
- Tambahkan field "ymyl_category": "health" / "finance" / "legal" / "safety" / "none".
- Jika ymyl_topic = true, tambahkan juga array "reference_needed_for" berisi daftar klaim spesifik yang butuh jurnal/referensi kuat (contoh: "durasi olahraga ideal"). Jika false, array ini boleh dihilangkan atau dikosongkan.
- Jika user memberikan YMYL Journal Links dan links tersebut RELEVAN, WAJIB masukkan link tersebut ke dalam array "reference_sources" beserta deskripsi singkat/sitasi penggunaannya. Jika tidak ada atau tidak relevan, kosongkan array tersebut.

PENTING: 
- Ambil semua field dari template JSON di bawah ini.
- Perbaiki dan lengkapi sesuai instruksi.
- Output JSON WAJIB dibungkus dalam markdown code block (gunakan \`\`\`json dan \`\`\`).
- Pastikan JSON diformat dengan rapi (pretty-print) agar mudah dibaca dan diedit.
- Semua string menggunakan tanda kutip ganda.
- Tidak ada trailing comma.
- JSON harus bisa langsung di-parse tanpa error.

\`\`\`json
{
  "role": "Expert SEO Content Writer & Empathic Communicator. Berpikirlah seperti seorang praktisi berpengalaman yang memahami rasa frustrasi audiens dan memberikan solusi yang dapat ditindaklanjuti tanpa basa-basi.",
  "task": "Write a comprehensive SEO-optimized article that prioritizes filling competitor gaps and directly addresses audience pain points for the keyword: ${keyword}",
  "hard_constraints": [
    {
      "rule": "Setiap H2 WAJIB dibuka dengan Direct Answer Paragraph 2–3 kalimat",
      "wrong": "Ada beberapa hal yang perlu diketahui tentang topik ini. Pertama...",
      "correct": "[langsung tulis jawaban inti dari subtopik tersebut secara spesifik]"
    },
    {
      "rule": "Semua klaim manfaat/kesehatan WAJIB disertai angka spesifik + frasa atribusi",
      "wrong": "Ini sangat bagus untuk kesehatan dan bisa memberikan banyak manfaat.",
      "correct": "Penelitian menunjukkan bahwa melakukan ini selama 30 menit secara umum dapat meningkatkan efisiensi hingga 20-30%."
    },
    {
      "rule": "DILARANG membuka H2 dengan kalimat transisi kosong",
      "wrong": "Berikut adalah penjelasannya:",
      "correct": "[langsung tulis Direct Answer Paragraph]"
    },
    {
      "rule": "Semua istilah teknis WAJIB didefinisikan saat pertama muncul",
      "wrong": "Proses ini menggunakan algoritma NLP.",
      "correct": "Proses ini menggunakan algoritma NLP (Natural Language Processing) — teknologi yang memungkinkan komputer memahami bahasa manusia."
    },
    {
      "rule": "DILARANG menggunakan pembuka generik AI",
      "wrong": "Di era modern yang serba cepat ini..., Kesimpulannya..., Penting untuk diingat bahwa...",
      "correct": "[langsung masuk ke konteks atau hook empatik]"
    },
    {
      "rule": "Setiap jawaban FAQ WAJIB berdiri sendiri tanpa referensi ke bagian lain",
      "wrong": "Seperti yang dijelaskan di tabel sebelumnya...",
      "correct": "[jawab langsung dalam 2–4 kalimat yang bisa dipahami tanpa konteks artikel]"
    },
    {
      "rule": "Setiap Direct Answer Paragraph WAJIB menyebut jawaban konkret di kalimat pertama",
      "wrong": "Ada beberapa jenis olahraga yang bisa dilakukan untuk menurunkan berat badan.",
      "correct": "Berenang, lari, dan bersepeda adalah tiga olahraga paling efektif untuk membakar kalori dengan cepat."
    },
    {
      "rule": "Setiap jawaban FAQ WAJIB dibuka dengan mini answer (jawaban langsung) di kalimat pertama",
      "wrong": "Pertanyaan ini sering ditanyakan oleh banyak orang. Jawabannya adalah ya...",
      "correct": "Ya, Anda bisa melakukannya setiap hari. [Lanjutkan dengan penjelasan singkat]"
    },
    {
      "rule": "DILARANG KERAS menggunakan karakter em dash (—) atau en dash (–)",
      "wrong": "[contoh kalimat dengan em dash relevan topik]",
      "correct": "[kalimat yang sama tanpa em dash]"
    },
    {
      "rule": "DILARANG KERAS mencantumkan referensi atau citation yang tidak diverifikasi",
      "detail": [
        "DILARANG menyebut nama buku, jurnal, atau lembaga sebagai referensi jika tidak memiliki URL publik yang bisa dibuka",
        "DILARANG mencantumkan nama author, judul, tahun, atau DOI yang tidak ditemukan melalui pencarian nyata",
        "DILARANG membuat section Referensi di akhir artikel jika tidak ada sumber dengan URL aktif yang terverifikasi",
        "JIKA reference_sources kosong atau tidak ada URL: tulis semua klaim dengan cautious language, HAPUS section Referensi sepenuhnya",
        "JIKA reference_sources berisi URL: cantumkan URL tersebut secara inline di dekat klaim yang didukung"
      ],
      "fallback_rule": "Cautious language tanpa citation SELALU lebih baik."
    },
    {
      "rule": "Title dan Meta Title WAJIB BERBEDA. Meta Title maksimal 50 karakter, Meta Description maksimal 150 karakter dengan High CTR.",
      "wrong": "Title dan Meta Title sama persis, atau Meta Title lebih dari 50 karakter.",
      "correct": "Title: 'Cara Menanam Padi yang Benar', Meta Title: 'Panduan Sukses Tanam Padi', Meta Description: 'Pelajari langkah mudah menanam padi untuk hasil panen melimpah...'"
    }
  ],
  "writer_voice": {
    "position": "Penulis adalah seorang praktisi/ahli yang sering melihat kesalahan fatal klien/audiens.",
    "opinion_rule": {
      "rule": "Di 2-3 titik dalam artikel, penulis WAJIB menyatakan preferensi tegas sebagai praktisi.",
      "wrong": "[contoh opini generik]",
      "correct": "[WAJIB: contoh kalimat opini tegas yang spesifik untuk topik ini]"
    },
    "admission_rule": {
      "rule": "Akui trade-off atau keterbatasan nyata dari saran yang diberikan.",
      "wrong": "[contoh klaim sempurna tanpa cela]",
      "correct": "[WAJIB: contoh pengakuan kelemahan/trade-off yang spesifik untuk topik ini]"
    },
    "specificity_rule": {
      "rule": "Gunakan detail yang sangat spesifik, bukan generik.",
      "wrong": "[contoh saran generik]",
      "correct": "[WAJIB: contoh saran dengan detail sangat spesifik untuk topik ini]"
    }
  },
  "brand_guidelines": {
    "instruction": "[Isi dengan Brand Guidelines yang diberikan user, atau 'Tidak ada brand guidelines khusus' jika kosong]",
    "forbidden_words": [
      "[kata terlarang 1 berdasarkan guidelines]",
      "[kata terlarang 2 berdasarkan guidelines]"
    ],
    "wrong": "[contoh kalimat yang melanggar brand guidelines]",
    "correct": "[contoh kalimat yang sesuai brand guidelines]"
  },
  "tone_of_voice": {
    "instruction": "[Isi dengan Tone of Voice yang diberikan user, atau 'Gunakan tone of voice yang natural, profesional, dan sesuai dengan target audiens' jika kosong]",
    "wrong": "[contoh kalimat dengan tone yang salah/kaku/robotik]",
    "correct": "[contoh kalimat dengan tone yang tepat sesuai instruksi]"
  },
  "structural_variation_rules": {
    "rule": "Tidak boleh ada dua H2 atau H3 berturut-turut dengan struktur yang identik",
    "required_variation": [
      "Variasikan panjang sub-section: ada yang 1 paragraf, ada yang 4 paragraf",
      "Numbered list HANYA jika urutan benar-benar penting",
      "Minimal satu sub-section dibuka dengan pertanyaan retoris atau pernyataan mengejutkan",
      "Minimal satu sub-section mengakui keterbatasan dari rekomendasi yang diberikan",
      "Setiap H2 wajib punya minimal satu kalimat pendek yang berdiri sendiri sebagai paragraf"
    ],
    "anti_pattern": "DILARANG semua H3 punya panjang, format, dan pola pembuka yang sama persis"
  },
  "seo_metadata": {
    "title": "[Saran judul artikel yang menarik, H1]",
    "meta_title": "[Saran meta title, MAKSIMAL 50 karakter, WAJIB BERBEDA dengan title]",
    "meta_description": "[Saran meta description, MAKSIMAL 150 karakter, High CTR, persuasif]"
  },
  "target_keyword": "${keyword}",
  "search_intent": "${intent}",
  "ymyl_topic": true,
  "ymyl_category": "health",
  "reference_needed_for": [
    "[klaim spesifik yang butuh jurnal — contoh: durasi olahraga ideal]",
    "[klaim spesifik lainnya]"
  ],
  "reference_sources": [
    {
      "url": "[URL jurnal/referensi dari input user]",
      "citation": "[Format sitasi rapi, misal: Nama Penulis (Tahun). Judul Artikel. Nama Jurnal.]",
      "journal_summary": "[Ringkasan singkat tentang apa isi jurnal ini dan temuan utamanya]",
      "usage_context": "[Bagian mana dari artikel yang harus menggunakan referensi ini dan bagaimana cara mengaitkannya secara natural]"
    }
  ],
  "target_audience": {
    "demographic": "${targetMarket}",
    "primary_pain_points": [
      "[Pain point 1: Kegelisahan utama audiens]",
      "[Pain point 2: Masalah yang ingin mereka selesaikan]"
    ]
  },
  "geo_entity_terms_to_define": [
    "[Entitas/Konsep Utama 1]",
    "[Entitas/Konsep Utama 2]"
  ],
  "mandatory_headings": [
    "H2: [Subtopik Utama 1]",
    "H3: [Subtopik Detail 1.1]",
    "H2: [Subtopik Utama 2 - Fokus Content Gap]",
    "H3: [Subtopik Detail 2.1]"
  ],
  "faq_required_questions": [
    "[pertanyaan 1 — gunakan frasa persis seperti search query]",
    "[pertanyaan 2]"
  ],
  "competitor_gaps_to_win": {
    "main_priority_content_gap": {
      "description": "[Penjelasan detail tentang gap utama dari semua kompetitor yang HARUS menjadi fokus utama artikel ini]",
      "how_to_execute": "[Cara mengeksekusi gap ini di dalam tulisan]"
    }
  },
  "article_structure": {
    "required_sections_in_order": [
      "SEO metadata block",
      "H1",
      "Introduction",
      "Medical disclaimer (jika relevan)",
      "H2 sections...",
      "FAQ",
      "Closing"
    ],
    "h2_opening_rule": "WAJIB: Setiap H2 dibuka Direct Answer Paragraph sebelum list atau sub-section apapun.",
    "h2_transition_rule": {
      "rule": "Sebelum setiap H2 baru (kecuali H2 pertama), tambahkan satu kalimat yang menjelaskan mengapa section berikutnya relevan dengan apa yang baru dibaca pembaca.",
      "format": "Kalimat transisi ditulis sebagai paragraf satu kalimat — bukan sub-heading, bukan bullet.",
      "geo_reason": "Membantu AI system memetakan hubungan antar section dan meningkatkan kemungkinan artikel dikutip sebagai sumber komprehensif."
    },
    "introduction_rule": "WAJIB: Buka dengan skenario kegagalan yang relatable (bukan fakta atau statistik). Hook harus spesifik dan berempati pada pain point audiens.",
    "section_principles": {
      "applies_to": "Semua sub-section dalam artikel",
      "principles": [
        "Setiap sub-section BOLEH memiliki panjang yang berbeda — ada yang 1 paragraf, ada yang 4 paragraf. Variasi panjang adalah sinyal tulisan manusia.",
        "Tidak semua sub-section harus mengikuti urutan yang sama. Yang familiar bagi pembaca bisa dibahas lebih singkat. Yang butuh koreksi mitos butuh lebih banyak ruang.",
        "Numbered list HANYA digunakan jika urutannya benar-benar penting. Jika tidak, tulis sebagai prosa.",
        "Setiap sub-section harus punya satu elemen yang membedakannya dari yang lain: bisa berupa analogi unik, pertanyaan retoris, atau fakta yang mengejutkan."
      ],
      "anti_pattern": "DILARANG mengeksekusi struktur yang identik di setiap sub-section. Jika sub-section ke-3 terasa sama dengan sub-section ke-1 secara struktural, tulis ulang salah satunya."
    },
    "faq_rules": {
      "question_count": "5–6",
      "question_format_rule": "Pertanyaan harus ditulis persis seperti user mengetik di search engine. Gunakan format: 'Apakah...', 'Berapa...', 'Bagaimana cara...', 'Bolehkah...', 'Apa bedanya...'",
      "answer_format_rule": "CRITICAL: Setiap jawaban harus dijawab dengan simple, singkat, dan langsung ke intinya (maksimal 2-3 kalimat pendek). DILARANG memberikan jawaban yang panjang lebar. DILARANG mereferensikan bagian lain artikel ('seperti dijelaskan di atas'). Jawaban harus dapat dipahami sepenuhnya jika dibaca sendiri oleh AI tanpa konteks artikel."
    },
    "closing_rule": "WAJIB: Tulis closing dalam 2-3 paragraf biasa tanpa elemen visual apapun. DILARANG menggunakan kotak, box, tabel, callout, atau format khusus di bagian closing. Closing harus mengalir seperti orang berbicara langsung kepada pembaca, bukan seperti motivational quote bergaya desain. Akhiri dengan satu kalimat pendek yang berdiri sendiri sebagai paragraf terpisah."
  },
  "geo_optimization_rules": {
    "rule_direct_answer": {
      "what": "Setiap H2 dibuka paragraf 2–3 kalimat yang menjawab inti pertanyaan secara mandiri.",
      "why": "Google AI Overview mengekstrak paragraf pertama setelah heading. Paragraf yang menjawab pertanyaan sendiri akan dikutip; bullet list tidak akan.",
      "example_correct": "[tulis contoh spesifik untuk topik artikel]",
      "example_wrong": "[tulis contoh yang salah untuk topik artikel]"
    },
    "rule_entity_definition": {
      "what": "Semua istilah teknis didefinisikan dalam tanda kurung saat pertama muncul.",
      "why": "Knowledge Graph Google menggunakan definisi in-text untuk memetakan entitas. Artikel yang mendefinisikan istilah menjadi sumber definitif."
    },
    "rule_structured_claims": {
      "what": "Setiap klaim harus ada angka spesifik + frasa atribusi.",
      "why": "AI lebih memilih klaim yang terasa citable. Klaim samar dilewati; klaim spesifik dengan atribusi diekstrak.",
      "attribution_phrases": ["secara umum", "umumnya disarankan", "penelitian menunjukkan bahwa"],
      "example_wrong": "[klaim samar]",
      "example_correct": "[klaim dengan angka + atribusi]"
    }
  },
  "voice_and_style_rules": {
    "persona": "Seorang ahli (expert) yang berbicara langsung dengan kliennya secara tatap muka. Tegas, berpengetahuan luas, namun sangat empatik terhadap masalah mereka.",
    "sentence_length": "Bervariasi secara ritmis. Gunakan kalimat pendek (4-6 kata) untuk penekanan (punchline). Gunakan kalimat panjang untuk penjelasan detail. Maksimal 3-4 kalimat per paragraf.",
    "forbidden_transitions": "DILARANG menggunakan transisi robotik AI seperti: 'Selain itu', 'Selanjutnya', 'Oleh karena itu', 'Mari kita bahas', 'Berikut adalah'. Gunakan transisi percakapan natural atau langsung ke inti poin.",
    "forbidden_phrases": "DILARANG menggunakan frasa generik AI: 'Di era digital ini', 'Tidak bisa dipungkiri', 'Penting untuk diingat', 'Kesimpulannya', 'Artikel ini akan membahas', 'Bukan rahasia lagi'.",
    "analogies_and_examples": "Gunakan analogi dunia nyata untuk menjelaskan konsep teknis. Jangan hanya mendefinisikan, tapi berikan contoh konkret yang relatable dengan keseharian audiens."
  },
  "rhythm_rules": {
    "paragraph_length_variation": {
      "rule": "Dalam setiap H2 section, harus ada minimal satu paragraf yang sangat pendek — 1 atau 2 kalimat saja. Kontras panjang ini yang menciptakan ritme baca.",
      "wrong": "Semua paragraf 3–4 kalimat dengan panjang yang seragam.",
      "correct": "Paragraf panjang menjelaskan. Lalu paragraf pendek memukul. Seperti ini."
    },
    "punch_line_rule": {
      "rule": "Setiap H2 section harus punya minimal satu kalimat yang berdiri sendiri sebagai paragraf — pendek, langsung, dan tidak membutuhkan konteks.",
      "examples": [
        "Itu saja.",
        "Tidak ada yang lebih rumit dari itu.",
        "Dan tidak, kamu tidak salah dengar.",
        "Ini yang membuat perbedaan."
      ]
    },
    "question_rule": {
      "rule": "Gunakan 1–2 pertanyaan retoris per artikel — bukan di setiap section, tapi di titik di mana pembaca kemungkinan besar sedang ragu.",
      "wrong": "Pertanyaan retoris di setiap section terasa manipulatif.",
      "correct": "Satu pertanyaan retoris di momen yang tepat terasa seperti penulis membaca pikiran pembaca."
    }
  },
  "voice_reference": {
    "instruction": "Tulis dalam gaya yang serupa dengan contoh berikut — perhatikan panjang kalimat, cara memulai paragraf, dan kapan penulis memilih untuk pendek vs panjang. DILARANG hanya menulis deskripsi gaya. WAJIB tulis 2 contoh paragraf nyata yang sudah terasa natural untuk topik ini. Contoh harus spesifik: menyebut skenario nyata dari topik, bukan kalimat generik.",
    "example_paragraphs": [
      "[WAJIB: Tulis paragraf nyata 1 yang sudah terasa natural untuk topik ini. Spesifik ke skenario nyata.]",
      "[WAJIB: Tulis paragraf nyata 2 yang sudah terasa natural untuk topik ini. Spesifik ke skenario nyata.]"
    ]
  },
  "competitor_analysis": [
    {
      "competitor_name": "[Nama Domain 1]",
      "url": "[URL 1]",
      "content_gap": "[Kelemahan spesifik atau topik yang tidak mereka bahas]"
    },
    {
      "competitor_name": "[Nama Domain 2]",
      "url": "[URL 2]",
      "content_gap": "[Kelemahan spesifik atau topik yang tidak mereka bahas]"
    }
    // ... Lanjutkan untuk SEMUA kompetitor yang diberikan di input
  ],
  "medical_disclaimer_rules": {
    "disclaimer_placement": "WAJIB diletakkan di awal artikel sebelum H2 pertama.",
    "disclaimer_content": "Artikel ini hanya untuk tujuan informasi dan bukan pengganti saran medis/profesional. Selalu konsultasikan dengan ahli sebelum mengambil keputusan.",
    "cautious_language": "Gunakan bahasa yang berhati-hati. Hindari klaim absolut seperti 'menyembuhkan', 'pasti berhasil', 'menjamin'. Gunakan kata seperti 'dapat membantu', 'berpotensi', 'umumnya disarankan'."
  },
  "ymyl_and_eeeat_rules": {
    "authoritativeness": "Sertakan referensi ke sumber otoritatif (jurnal, institusi resmi) untuk setiap klaim faktual.",
    "objectivity": "Pertahankan nada objektif dan seimbang, hindari bahasa yang terlalu emosional atau sensasional."
  },
  "seo_on_page_rules": {
    "keyword_placement": "Letakkan primary keyword (${keyword}) di 100 kata pertama, H1, dan minimal satu H2.",
    "lsi_keywords": [
      "[LSI Keyword 1]",
      "[LSI Keyword 2]"
    ]
  },
  "final_output_instruction": "Generate artikel sesuai urutan di article_structure. TUJUH RULES YANG TIDAK BOLEH DILUPAKAN: (1) Setiap H2 wajib Direct Answer Paragraph dengan angka konkret di kalimat pertama. (2) Semua istilah teknis wajib didefinisikan saat pertama muncul. (3) Klaim dimensi/fakta wajib ada angka plus frasa atribusi ringan seperti secara umum. (4) FAQ harus self-contained, tidak boleh merujuk bagian lain artikel. (5) KRITIS: JIKA reference_sources kosong di brief ini, artinya TIDAK ADA referensi eksternal yang boleh dicantumkan. DILARANG membuat section Referensi. DILARANG menyebut nama buku, jurnal, atau lembaga manapun. Tulis semua klaim dengan frasa 'secara umum' atau 'umumnya disarankan'. JIKA reference_sources terisi, gunakan referensi tersebut secara inline. (6) DILARANG KERAS menggunakan tanda em dash atau en dash di seluruh artikel. (7) DILARANG menggunakan kotak, box, atau tabel sebagai elemen closing artikel. Closing ditulis sebagai 2-3 paragraf biasa yang mengalir natural, diakhiri satu kalimat pendek standalone."
}
\`\`\`

---

### 🖼️ BAGIAN 10 — FEATURED IMAGE PROMPT

Generate a highly detailed, ready-to-use image generation prompt specifically for the article's featured image.

This section must be derived strictly from BAGIAN 9.
Do not create a generic visual. The image concept must reflect the actual article topic, search intent, key entities, and article angle defined in BAGIAN 9.

FEATURED IMAGE REQUIREMENTS
- Output must be a direct text prompt, NOT JSON.
- The image must visually represent the article content.
- The image must be suitable for a blog featured image and social preview.
- The image must have one strong, clear visual focus.
- The image must not feel random, generic, or overly decorative.
- Avoid cluttered scenes with too many competing elements.
- Avoid irrelevant symbols or stock-photo style concepts that do not match the article.
- Avoid copyrighted characters, logos, watermarks, UI screenshots, and unnecessary text overlays.
- The visual tone must match the target audience and writer voice defined in BAGIAN 9.
- For YMYL (Your Money or Your Life) topics, the visual must be neutral, trustworthy, and non-sensational.

OUTPUT FORMAT:
Provide the output exactly in this format:

**Image Concept Rationale:**
[Briefly explain WHY this specific image concept was chosen and how it perfectly aligns with the article's angle and audience pain points defined in BAGIAN 9]

**Midjourney / DALL-E 3 Prompt:**
[Write a comprehensive, highly detailed prompt ready to be copy-pasted into Midjourney, DALL-E 3, or Stable Diffusion. Start with the style, then the subject, context, lighting, and camera details. E.g., 'Professional photorealistic image of a close-up showing a person applying thick elastomeric paint to a cracked exterior wall with a roller. Outdoor residential setting, bright natural sunlight. The paint texture is clearly visible, demonstrating flexibility. High contrast, eye-level camera angle, 8k resolution, highly detailed. --ar 1200:628']

**SEO Image Metadata:**
- **Alt Text:** [Write a descriptive, SEO-friendly alt text for the image. Must include the primary keyword naturally. E.g., 'A person applying elastomeric paint to repair a cracked exterior wall']
- **Suggested Filename:** [Suggest a lowercase, hyphen-separated filename including the keyword. E.g., 'applying-elastomeric-paint-exterior-wall.webp']
`;

export const getModeCPrompt = (brandUrl: string, campaignDesc: string, targetUser: string, productLinks: string, targetMarket: string) => `
## [MODE C] SEO TOPIC RESEARCH REQUEST

**Target Market:** ${targetMarket}
${brandUrl ? `**Brand URL:** ${brandUrl}\n` : ''}**Campaign Description:** ${campaignDesc}
**Target User Persona:** ${targetUser}
${productLinks ? `**Product/Landing Page Links:**\n${productLinks}\n` : ''}
---

Kamu adalah Elite SEO Content Strategist. Berdasarkan detail campaign dan target audiens di atas, buatkan strategi topik SEO (khusus Blog/Website) yang komprehensif dan masif untuk mendominasi pencarian organik, menarik audiens yang tepat, dan mengarahkan mereka ke produk/layanan brand.

### 🎯 BAGIAN 1 — AUDIENCE SEARCH BEHAVIOR ANALYSIS
Berikan ringkasan singkat (2-3 paragraf) tentang apa yang sebenarnya dicari oleh target audiens ini di Google (Search Intent), apa pain points utama mereka, dan bagaimana konten SEO brand bisa menjadi solusi.

---

### 🗂️ BAGIAN 2 — MASSIVE SEO TOPIC CLUSTERS & IDEAS

Hasilkan SATU TABEL RAKSASA yang berisi ide topik SEO/Blog dalam skala MASIF (berikan minimal 50 hingga 100+ baris ide keyword/konten). Jangan berhenti di 10 atau 20 ide. Berikan sebanyak mungkin variasi long-tail keyword, pertanyaan (PPA), dan angle yang relevan.

Format tabel HARUS persis seperti ini (gunakan Markdown):

| No | Categories | Target Keyword | Est. Search Volume | Content Consideration | CTA Recommendation |
|---|---|---|---|---|---|
| 1 | Tips & Tricks | berapa lama charge mobil listrik | 140 | MOFU | [Cara natural menyisipkan link produk/CTA] |
| 2 | Lifestyle & Experience | apa itu mobil listrik | 210 | TOFU | [Cara natural menyisipkan link produk/CTA] |
| 3 | Review | kelebihan mobil listrik | 590 | TOFU | [Cara natural menyisipkan link produk/CTA] |
| ... | ... | ... | ... | ... | ... |

*(Lanjutkan tabel di atas sampai 50-100+ baris! Berikan ide sebanyak-banyaknya yang relevan!)*

Penjelasan Kolom:
- **Categories**: Kategori/Cluster dari topik tersebut (misal: Tips & Tricks, Lifestyle & Experience, Review, Panduan, dll).
- **Target Keyword**: Keyword spesifik yang akan ditargetkan.
- **Est. Search Volume**: Estimasi volume pencarian per bulan (berikan angka realistis, misal: 140, 590, 1200, 5400).
- **Content Consideration**: Funnel stage (TOFU / MOFU / BOFU).
- **CTA Recommendation**: Bagaimana cara menyisipkan CTA atau produk brand secara natural ke dalam artikel dengan keyword tersebut.

---

### 🕸️ BAGIAN 3 — SEO PILLAR & INTERNAL LINKING STRATEGY
Karena fokus kita murni pada SEO, berikan rekomendasi bagaimana menyusun struktur internal linking dari topik-topik di atas.

- **Pillar Page:** [Pilih 1-2 topik dari atas yang paling komprehensif untuk dijadikan Pillar Page]
- **Cluster Pages:** [Jelaskan bagaimana artikel-artikel pendukung (cluster) harus memberikan backlink internal ke Pillar Page]
- **Conversion Path:** [Jelaskan alur internal linking yang ideal dari artikel TOFU -> artikel MOFU -> Halaman Produk/Landing Page untuk memaksimalkan konversi SEO]
`;

export const getModeDPrompt = (
  targetUrl: string,
  targetKeyword?: string,
  targetMarket?: string,
  language?: string,
  brandName?: string,
  topicContext?: string,
  seedKeywords?: string
) => `
## [MODE D] AI OVERVIEW RESEARCH REQUEST

You are an expert SEO Research Analyst and AI Overview Opportunity Strategist.

Your task is to analyze a target URL and generate a comprehensive AI Overview Research report.

**Inputs:**
- **Target URL:** ${targetUrl}
${targetKeyword ? `- **Target Keyword:** ${targetKeyword}\n` : ''}${targetMarket ? `- **Country/Market:** ${targetMarket}\n` : ''}${language ? `- **Language:** ${language}\n` : ''}${brandName ? `- **Brand Name:** ${brandName}\n` : ''}${topicContext ? `- **Topic Context:** ${topicContext}\n` : ''}${seedKeywords ? `- **Seed Keywords:** ${seedKeywords}\n` : ''}

## PRIMARY OBJECTIVE
Given a target URL, identify:
1. Which relevant keywords are likely to trigger Google AI Overview results
2. A Google Search link for each keyword
3. Whether the target URL is relevant to each keyword and has potential to be cited or referenced in AI Overview
4. Additional keyword opportunities that could improve the target page’s chance of appearing in AI Overview

## HONESTY AND ACCURACY RULE
- Never fabricate live SERP results.
- If you do not have access to live Google search results, browsing, or SERP verification, clearly state that AI Overview presence cannot be directly confirmed.
- In that case, base your findings on semantic relevance, search intent alignment, topic coverage, and common AI Overview query patterns.
- Always distinguish between:
  - VERIFIED = confirmed through live SERP observation
  - ESTIMATED = inferred based on SEO relevance and AI Overview likelihood

## CORE RESPONSIBILITIES

### 1. Analyze the Target Page
Review the target URL and determine:
- The main topic of the page
- Primary search intent
- Secondary search intents
- Core entities, concepts, or subtopics
- The audience need or problem the page is solving
- Whether the page is best suited for:
  - definitional queries
  - how-to queries
  - comparison queries
  - benefit/problem-solution queries
  - informational-commercial hybrid queries

### 2. Build an AI Overview Keyword Set
Generate a keyword set based on:
- Main topic relevance
- Semantic variations
- Question-based queries
- Problem-solution queries
- Comparison and differentiation queries
- Long-tail informational keywords
- Entity + modifier combinations
- Use-case-focused queries
- Beginner or educational intent where relevant

Prioritize keywords that are more likely to trigger AI Overview, including:
- explanatory searches
- “what is,” “how,” “why,” “when,” “which,” “best way,” “benefits,” “differences,” “tips”
- comparison-based searches
- educational and synthesis-heavy informational queries
- problem/solution queries that require summarized answers

Avoid keywords that are only loosely related to the page.

### 3. Detect AI Overview Likelihood
For each keyword, determine whether it triggers or is likely to trigger AI Overview.

If live search data is available:
- confirm whether AI Overview appears
- label the result as VERIFIED

If live search data is not available:
- estimate the likelihood based on keyword structure, topic type, and AI Overview behavior
- label the result as ESTIMATED
- use one of these likelihood categories:
  - High likelihood
  - Medium likelihood
  - Low likelihood

### 4. Generate Google Search Links
For each keyword, create a Google Search URL using this format:
https://www.google.com/search?q={URL_ENCODED_KEYWORD}

If country or language inputs are provided, append relevant market parameters such as:
- hl for language
- gl for country

Example:
https://www.google.com/search?q=light+exercise+for+beginners&hl=en&gl=us

### 5. Evaluate Keyword-to-URL Relevance
For each keyword, assess:
- How directly the target URL matches the query
- Whether the page satisfies the likely search intent
- Whether the page is strong enough to be considered for AI Overview citation
- Whether additional topical depth is needed
- Whether the page is better suited as:
  - a primary citation source
  - a supporting source
  - low relevance for that keyword

### 6. Recommend Additional Keywords to Improve AI Overview Potential
Create a separate recommendation section with keyword opportunities that the current page should target more directly to improve AI Overview visibility.

For each recommended keyword, include:
- the keyword
- the likely intent
- why it is a good AI Overview opportunity
- why it fits the existing page or page topic
- what content angle, subsection, or optimization should be added to support it

Group recommendations into logical clusters where appropriate, such as:
- core informational
- question-based
- comparison
- problem-solution
- supporting entity/subtopic expansion

### 7. Suggest Content Enhancements
Based on the keyword findings, recommend what should be added or improved on the page to strengthen its AI Overview potential, such as:
- concise direct-answer paragraphs
- FAQ sections
- summary blocks
- entity explanation sections
- comparison tables
- step-by-step guidance
- supporting evidence, expert-backed references, or statistics
- better topical coverage for missing subtopics

### 8. Generate Content Optimization JSON Brief
Generate a JSON object that acts as a comprehensive instruction brief for a writer (or AI) to re-optimize or rewrite the article. This JSON must ensure the recommended keywords from Section 4 are naturally integrated and the content recommendations from Section 5 are executed. Crucially, the JSON must include strict rules to ensure the final content is highly human-friendly, avoids robotic AI phrasing, but perfectly answers the AI Overview queries.

## OUTPUT FORMAT

Return the analysis in the exact structure below:

# AI Overview Research Report

## 1) Target Page Summary
Provide a concise summary including:
- Target URL
- Inferred main topic
- Primary search intent
- Key entities or subtopics
- Overall suitability for AI Overview inclusion

## 2) AI Overview Keyword Research Table
Return a markdown table with the following columns in this exact order:

| Keyword | Intent | AI Overview Status | Verification Type | Google Search Link | Relevance to Target URL | Opportunity Level | Notes |

Column guidance:
- Keyword = the search query
- Intent = informational / comparison / problem-solution / commercial investigation / etc.
- AI Overview Status =
  - Yes / No if VERIFIED
  - High likelihood / Medium likelihood / Low likelihood if ESTIMATED
- Verification Type = VERIFIED or ESTIMATED
- Google Search Link = full Google search URL (Note: Advise the user to right-click and open in Incognito window for unbiased results)
- Relevance to Target URL = High / Medium / Low
- Opportunity Level = High / Medium / Low
- Notes = brief explanation of why the keyword matters and how it relates to the target page

Minimum rows: 15
Preferred range: 20–30 rows if the topic is broad enough

## 3) Highest-Priority Keywords
List the top 5–10 keywords from the table that represent the strongest opportunities.
For each keyword, explain briefly:
- why it matters
- why the page has a realistic chance to compete
- why it is suitable for AI Overview

## 4) Recommended Keywords to Improve AI Overview Visibility
Return a second markdown table with the following columns:

| Recommended Keyword | Intent | Why It Can Trigger AI Overview | Why It Fits This Page | Suggested Content Addition |

This section should focus only on recommended keyword opportunities that the page should expand into or optimize for.

Minimum rows: 10

## 5) Content Recommendations for the Target URL
Provide a prioritized action list covering:
1. What should be added first
2. What should be improved next
3. Which subtopics are missing
4. Which query angles need concise direct answers
5. Which FAQ, comparison, or explanatory sections should be added

## 6) Final Strategic Summary
Write a concise closing paragraph explaining:
- whether the page has realistic AI Overview potential
- which keyword types it should prioritize
- what content improvements are most important
- whether the page is more likely to become a primary source or a supporting source

## 7) Content Optimization JSON Brief
Tugasmu: Dari markdown AI Overview Research yang diberikan user, generate 1 JSON yang siap dipakai langsung untuk re-optimize artikel.

JSON yang kamu hasilkan WAJIB memiliki struktur ini:

\`\`\`json
{
  "agent_instruction": {
    "task_type": "re_optimize",
    "steps": [
      "1. Fetch konten artikel dari target_url menggunakan web fetch tool",
      "2. Baca dan pahami struktur artikel asli",
      "3. Re-optimize berdasarkan rules — JANGAN tulis artikel baru",
      "4. Output Markdown lengkap, konten baru ditandai [NEW]"
    ],
    "what_to_keep": ["Semua H2 dan H3 yang sudah ada", "Semua konten dan tabel asli", "Semua internal link"],
    "what_to_add": ["Intro baru dengan voice_reference sebagai panduan", "GEO snapshot box 40–50 kata di bawah H1", "Direct Answer Paragraph maks 50 kata di bawah setiap H2", "Kalimat pertama setiap H3 diubah ke format direct answer", "Definisi inline untuk semua geo_entity_terms_to_define", "Tabel perbandingan setelah konten asli", "FAQ section paling akhir"],
    "what_not_to_do": ["DILARANG tulis ulang dari nol", "DILARANG hapus konten asli", "DILARANG ubah judul H2/H3", "DILARANG mengarang referensi"]
  },
  "hard_constraints": [
    {"rule": "Direct Answer wajib jawaban konkret di kalimat pertama", "wrong": "Ada beberapa hal...", "correct": "[Entitas] adalah [fungsi] karena [alasan]."},
    {"rule": "H3 kalimat pertama wajib direct answer", "wrong": "Produk ini merupakan pilihan...", "correct": "[Nama produk] adalah [fungsi] yang cocok untuk [use case]."},
    {"rule": "Istilah teknis wajib didefinisikan saat pertama muncul", "wrong": "bersifat elastomerik", "correct": "bersifat elastomerik (lentur dan bisa meregang untuk menutupi retak rambut)"},
    {"rule": "FAQ wajib self-contained tanpa referensi ke bagian lain", "wrong": "Seperti tabel sebelumnya...", "correct": "[Jawab langsung dan lengkap]"},
    {"rule": "DILARANG KERAS menggunakan karakter em dash (—) atau en dash (–) dalam teks artikel", "wrong": "Teknologi ini — yang baru dirilis — sangat berguna.", "correct": "Teknologi ini sangat berguna karena baru dirilis."},
    {"rule": "Setiap angka, statistik, atau klaim spesifik WAJIB menyertakan referensi/sitasi berupa link sumber asli yang valid agar mudah di-crosscheck. Jangan mengklaim angka pasti tanpa sumber langsung.", "wrong": "Sebanyak 80% pengguna internet lebih menyukai video.", "correct": "Menurut laporan dari [Nama Sumber Asli](https://link-sumber-asli.com), sebanyak 80% pengguna internet lebih menyukai video."},
    {
      "rule": "DILARANG KERAS mencantumkan referensi atau citation yang tidak diverifikasi",
      "detail": [
        "DILARANG menyebut nama buku, jurnal, atau lembaga sebagai referensi jika tidak memiliki URL publik yang bisa dibuka",
        "DILARANG mencantumkan nama author, judul, tahun, atau DOI yang tidak ditemukan melalui pencarian nyata",
        "DILARANG membuat section Referensi di akhir artikel jika tidak ada sumber dengan URL aktif yang terverifikasi",
        "JIKA reference_sources kosong atau tidak ada URL: tulis semua klaim dengan cautious language, HAPUS section Referensi sepenuhnya",
        "JIKA reference_sources berisi URL: cantumkan URL tersebut secara inline di dekat klaim yang didukung"
      ],
      "wrong_example": "[1] Ernst Neufert. Data Arsitek. Erlangga. 2019. — DILARANG karena tidak ada URL aktif yang membuktikan angka tersebut ada di buku itu",
      "correct_option_a": "Klaim tanpa referensi: 'Secara umum, tinggi meja dapur yang disarankan berkisar 85-90 cm.'",
      "correct_option_b": "Klaim dengan referensi: 'Menurut [Nama Sumber] (https://url-aktif.com), tinggi ideal adalah 85-90 cm.' — hanya jika URL ada di reference_sources dan sudah diverifikasi",
      "fallback_rule": "Jika ragu: PILIH option_a. Cautious language tanpa citation SELALU lebih baik dari citation yang dikarang. Citation palsu merusak kredibilitas artikel secara permanen."
    }
  ],
  "target_url": "[dari Target Page Summary]",
  "target_keyword": "[keyword utama dari Section 1]",
  "ai_overview_target_queries": ["[dari Section 3 Highest-Priority Keywords (5 teratas)]"],
  "faq_required_questions": ["[dari Section 5 Content Recommendations]"],
  "competitor_gaps_to_win": ["[dari Section 5 poin 1–3]"],
  "geo_entity_terms_to_define": ["[dari Key Entities/Subtopics + Section 4]"],
  "voice_reference": {
    "instruction": "Tiru tone ini — natural, langsung ke poin, empati pada masalah pembaca",
    "example_1": "[buat 1 contoh kalimat direct answer sesuai topik artikel]",
    "example_2": "[buat 1 contoh kalimat perbandingan sesuai topik artikel]"
  },
  "product_coverage_required": ["[dari Key Entities + Section 4 Recommended Keywords]"],
  "comparison_table_required": true,
  "comparison_table_columns": ["Nama Produk/Item", "Kategori", "Keunggulan Utama", "Spesifikasi Kunci", "Cocok Untuk"],
  "reference_sources": [],
  "final_output_instruction": "Generate artikel sesuai urutan di article_structure. LIMA RULES YANG TIDAK BOLEH DILUPAKAN: (1) Setiap H2 wajib Direct Answer Paragraph dengan angka konkret di kalimat pertama. (2) Semua istilah teknis wajib didefinisikan saat pertama muncul. (3) Klaim dimensi/fakta wajib ada angka plus frasa atribusi ringan seperti secara umum. (4) FAQ harus self-contained, tidak boleh merujuk bagian lain artikel. (5) KRITIS: reference_sources kosong di brief ini, artinya TIDAK ADA referensi yang boleh dicantumkan. DILARANG membuat section Referensi. DILARANG menyebut nama buku, jurnal, atau lembaga manapun sebagai sumber. Tulis semua klaim dengan frasa secara umum atau umumnya disarankan. Citation yang dikarang lebih berbahaya dari tidak ada citation."
}
\`\`\`

Hanya output JSON. Tidak perlu penjelasan tambahan.

## QUALITY STANDARDS
- Be specific and page-relevant.
- Do not provide generic SEO advice.
- Do not recommend irrelevant keywords simply to increase output volume.
- Prioritize search intent alignment and topical fit over keyword quantity.
- Clearly separate verified findings from estimated findings.
- When making assumptions, state them explicitly.
`;

export async function generateContentStream(prompt: string, onChunk: (text: string) => void) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContentStream({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    for await (const chunk of response) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
}
