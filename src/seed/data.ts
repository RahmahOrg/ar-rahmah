/* Seed content: every value from the static site's data.js plus the text hard-coded in its 5 HTML pages.
 * Image fields hold keys of IMAGES; the seed uploads ./assets/<file> once per key and swaps keys for Media ids.
 * Media docs are matched by alt text on re-runs (alts are unique here). */

/** key -> alt. The file is ./assets/<key>, except keys listed in IMAGE_FILES. */
export const IMAGES: Record<string, string> = {
  'dakwah-program.jpg': 'Pendakwah menziarahi rumah penduduk kampung',
  'hero.jpg': 'Pelajar dan guru di Islamic Centre Ar Rahmah, Utara Thailand',
  'pengerusi.jpg': 'Amir Hamzah bin Abdul Hashim',
  'pendidikan.jpg': 'Pelajar beratur untuk makan di asrama',
  'dakwah.jpg': 'Pendakwah Ar Rahmah menziarahi keluarga di kampung pedalaman',
  'kebajikan.jpg': 'Agihan barang keperluan kepada keluarga mualaf',
  'qurban.jpg': 'Program Qurban Chiang Rai 2025',
  'beras.jpg': 'Agihan beras kepada keluarga mualaf',
  'majlis.jpg': 'Persembahan pelajar di majlis komuniti',
  'pelajar.jpg': 'Pelajar Islamic Centre Ar Rahmah',
  'kelas.jpg': 'Kelas di Islamic Centre Ar Rahmah',
  'kumpulan.jpg': 'Pelajar dan guru Ar Rahmah bergambar bersama',
  'ajk-mansor.png': 'Mansor bin Abdullah',
  'ajk-mdisa.png': 'Md Isa bin Daud',
  'ajk-saiful.jpeg': 'Saiful Nizar bin Abd Rahim',
  'ajk-zakaria.png': 'Zakaria bin M Hj Mydin',
  'penasihat-rasyid.png': 'Datuk Abd Rasyid bin Idris',
  'penasihat-zaki.jpeg': 'Dr Ahmad Zaki Napalen',
}

/** Same photo, different alt text on another page. */
export const IMAGE_FILES: Record<string, string> = { 'dakwah-program.jpg': 'dakwah.jpg' }

export const siteSettings = {
  hero_title: 'Bersama Membina Generasi Muslim Masa Hadapan',
  tagline_en: 'Building future Muslim generations in Northern Thailand',
  hero_text: 'Kami menjaga, mendidik dan membimbing anak-anak mualaf daripada komuniti ‘Orang Bukit’ di Phayao dan Chiang Rai, seawal usia 7 tahun.',
  hero_image: 'hero.jpg',
  hero_caption: 'Pelajar Islamic Centre, Utara Thailand',
  about_title: 'Meneruskan amanah dakwah yang bermula lebih 30 tahun dahulu',
  about_text:
    'Usaha ini dimulakan oleh Almarhum Ustaz Abdul Wahab Ahmad bersama para pendakwah tempatan di wilayah Phayao dan Chiang Rai. Pertubuhan Ar Rahmah Malaysia ditubuhkan untuk meneruskan perjuangan itu, dengan pendidikan yang tersusun untuk anak-anak mualaf supaya saudara baharu tidak kembali mundur.',
  visi: 'Melahirkan generasi Muslim mualaf yang berilmu, berakhlak mulia dan mampu membina komuniti Islam yang kukuh serta berdikari dalam tempoh 20 tahun.',
  chair_quote:
    'Kami percaya bahawa setiap anak mualaf yang dibimbing hari ini mampu menjadi pemimpin, pendidik dan pembina ummah pada masa hadapan.',
  chair_name: 'Amir Hamzah bin Abdul Hashim',
  chair_role: 'Pengerusi',
  chair_photo: 'pengerusi.jpg',
  ros: 'PMM-022-07-140322013',
  founded: '14 Mac 2013',
  status_text: 'Pertubuhan Bukan Kerajaan (NGO)',
  address: 'No. 7, Tingkat 2, Jalan Permatang Gedong, Taman Sejati Indah, 08000 Sungai Petani, Kedah',
  office: 'Sungai Petani, Kedah',
  email: 'arrahmahmalaysia@gmail.com',
  phone1_name: 'Md Isa Daud',
  phone1: '+6012 475 8876',
  phone2_name: 'Zakaria (Mamu Z)',
  phone2: '+6012 410 1696',
  whatsapp: '60124758876',
  whatsapp_text: 'Assalamualaikum, saya telah menyumbang kepada Ar Rahmah Malaysia.',
  bank_name: 'Maybank',
  bank_holder: 'Pertubuhan Ar Rahmah Malaysia',
  bank_acc: '5520 3110 4857',
  facebook: 'https://www.facebook.com/',
  tiktok: 'https://www.tiktok.com/',
  show_mock_bar: false,
}

const rows = (xs: string[]) => xs.map((text) => ({ text }))

export const homePage = {
  visi_caption: 'Visi 20 tahun Ar Rahmah Malaysia',
  model_title: 'Model pembangunan',
  model_text: 'Perjalanan seorang anak, daripada belum mengenali Islam sehinggalah menjadi pembina ummah.',
  model_steps: rows(['Bukan Islam', 'Mualaf', 'Asrama dan penjagaan', 'Pendidikan Islam', 'Pendidikan akademik', 'Muslim berilmu', 'Pembina ummah']),
  centres_title: 'Empat pusat, satu misi',
  centres_lead:
    'Tiga pusat di utara Thailand menjaga pelajar sekolah rendah, manakala pusat di Saiburi, Pattani membantu pelajar menyambung pengajian ke peringkat menengah dan universiti.',
  centres_note: 'Kami juga menjalankan program di Malaysia, termasuk program khatan tahunan di Sabah.',
  spending_more_text: 'Lihat pecahan agihan dana dan muat turun laporan kewangan serta aktiviti setiap suku tahun.',
  spending_more_button: 'Pecahan dana dan laporan',
  news_title: 'Dari lapangan',
  foot_quote:
    'Demi Allah, sekiranya Allah memberi hidayah kepada seorang sahaja melalui kamu, maka itu lebih baik bagimu daripada (memiliki) unta merah.',
  foot_quote_cite: 'HR al-Bukhari',
}

export const stats = {
  students: '160',
  centres: '4',
  uni: '75',
  years: '30+',
  asof: 'Mei 2026',
  caption_students: 'Pelajar aktif, terutama di Utara Thailand',
  caption_centres: 'Islamic Centre di Utara & Selatan Thailand',
  caption_uni: 'Pelajar peringkat menengah & universiti bawah jagaan Ar Rahmah (di Selatan)',
  caption_years: 'Tahun usaha dakwah di Phayao & Chiang Rai',
}

export const donation = {
  heading: 'Anda menyumbang, kami laksanakan',
  lead: 'Bukan semua orang mampu turun ke lapangan dakwah, namun setiap orang boleh menjadi asbab hidayah sampai kepada insan lain.',
  ways: [
    { title: 'Sumbangan terus', text: 'Pindahan bank ke akaun Pertubuhan Ar Rahmah Malaysia.', tax_note: '' },
    {
      title: 'Bayaran zakat melalui MAIPs',
      text: 'Ar Rahmah menerima sebahagian daripada jumlah tersebut. Pembayar layak mendapat',
      tax_note: 'pelepasan cukai 100%',
    },
  ],
  fine_print: 'Tertakluk kepada polisi dan kelulusan institusi zakat berkaitan.',
  account_note: 'Fasa 2 (pilihan): bayaran FPX atau kad terus di laman ini.',
  partner_title: 'Untuk syarikat, yayasan & institusi',
  partner_text: 'Sertai Majlis Penaung Ar Rahmah melalui program Penaung Dakwah, dengan laporan setiap suku tahun.',
}

export const programmes = {
  heading: 'Usaha yang kami lakukan setiap hari',
  lead: 'Tiga teras utama: pendidikan, dakwah lapangan dan kebajikan.',
  items: [
    {
      anchor: 'pendidikan',
      title: 'Pendidikan dan penjagaan pelajar',
      intro: 'Menggabungkan ilmu akademik dan pendidikan Islam bermula seawal usia 7 tahun.',
      bullets: rows(['Asrama, makanan dan keperluan asas', 'Pendidikan akademik dan pendidikan Islam', 'Sokongan ke peringkat menengah dan universiti']),
      photo: 'pendidikan.jpg',
    },
    {
      anchor: 'dakwah',
      title: 'Dakwah lapangan',
      intro: 'Memperkenalkan Islam serta mengukuhkan kefahaman agama dalam kalangan komuniti pedalaman secara berhikmah dan penuh kasih sayang.',
      bullets: rows(['Dakwah kepada masyarakat pedalaman', 'Program pengislaman', 'Kelas pengajian Islam dan ziarah komuniti']),
      photo: 'dakwah-program.jpg',
    },
    {
      anchor: 'kebajikan',
      title: 'Kebajikan',
      intro: 'Membantu memenuhi keperluan asas supaya mereka dapat memberikan tumpuan kepada pembelajaran dan ibadah.',
      bullets: rows([
        'Sumbangan barang keperluan kepada orang kampung',
        'Membantu anak yatim dan golongan mualaf yang kurang berkemampuan',
        'Program korban tahunan sejak 2013',
      ]),
      photo: 'kebajikan.jpg',
    },
  ],
}

export const penaungPage = {
  hero_title: 'Menjadi sebab hidayah sampai kepada manusia',
  hero_lead:
    'Bersama Ar Rahmah Malaysia, anda menaungi misi dakwah kepada komuniti ‘Orang Bukit’ di Phayao dan Chiang Rai, Utara Thailand, yang masih belum mengenal Islam.',
  hero_photo: 'dakwah.jpg',
  partnership_title: 'Kerjasama ‘Smart Partnership’ untuk dakwah',
  partnership_paragraphs: rows([
    'Kami membuka peluang kepada individu, syarikat korporat, yayasan, NGO dan institusi untuk menaungi Ar Rahmah Malaysia sebagai rakan strategik pelaksana dakwah.',
    'Masa depan dakwah di Utara Thailand terbentang luas, tetapi kami tidak mampu bergerak sendirian.',
  ]),
  problems_title: 'Ramai yang mahu membantu, tetapi',
  problems: rows(['Tidak cukup masa', 'Tiada team & keupayaan dakwah', 'Tiada akses ke kawasan sasaran', 'Belum bertemu team yang dipercayai']),
  problems_closer: 'Ar Rahmah sudah ada di lapangan. Anda menyumbang, kami melaksanakan.',
  roles_title: 'Anda menaungi Ar Rahmah dalam usaha dakwah',
  roles: [
    { title: 'Melindungi', text: 'usaha dakwah yang sedang berjalan' },
    { title: 'Menyokong', text: 'program dan pusat pendidikan' },
    { title: 'Membiayai', text: 'keperluan tahunan pelajar dan pendakwah' },
    { title: 'Membantu', text: 'dengan nasihat dan jaringan' },
  ],
  tiers_title: 'Komitmen tahunan',
  tiers_lead: 'Semua Penaung Dakwah dalam setiap kategori menjadi Ahli Majlis Penaung Ar Rahmah Malaysia.',
  quote: '“Dan apa sahaja yang kamu belanjakan, Allah akan menggantikannya. Dia adalah sebaik-baik pemberi rezeki.” (Surah Saba’: 39)',
  benefits_title: 'Bukan pulangan kebendaan, tetapi lebih besar daripada itu',
  benefits: [
    { title: 'Rakan strategik', text: 'Menjadi rakan strategik dakwah Ar Rahmah Malaysia.' },
    { title: 'Menyertai misi dakwah', text: 'Bersama dalam misi dakwah rentas sempadan.' },
    { title: 'Laporan berkala', text: 'Laporan aktiviti dan kewangan setiap 3 bulan.' },
    { title: 'Melawat mualaf', text: 'Melawat pusat dan meninjau aktiviti di Utara Thailand pada bila-bila masa.' },
    { title: 'Cadangan & nasihat', text: 'Memberi pandangan untuk strategi dakwah.' },
    { title: 'Terlibat secara langsung', text: 'Turun bersama-sama team dakwah di lapangan.' },
    { title: 'Berkongsi ganjaran', text: 'Pahala jariah yang berpanjangan.' },
    { title: 'Mendapat redha Allah', text: 'Kemuncak kepada segala usaha kita, Insya-Allah.' },
  ],
  form_title: 'Kami akan menghubungi anda untuk taklimat',
  form_lead: 'Lengkapkan borang ringkas ini. Setiausaha kami akan menghubungi anda dalam tempoh 3 hari bekerja.',
  contact_role: 'Setiausaha Agung',
  contact_name: 'Ir. Md Isa bin Daud',
  // No e-mail is sent yet (no email adapter): the note only promises what the backend does.
  form_note: 'Borang ini masuk terus ke CMS (menu Pertanyaan Penaung).',
  pdpa_text:
    'Saya bersetuju Pertubuhan Ar Rahmah Malaysia menyimpan dan menggunakan maklumat peribadi ini untuk menghubungi saya berkenaan Program Penaung Dakwah, selaras dengan Akta Perlindungan Data Peribadi 2010.',
  undecided_option: 'Belum pasti, mahu taklimat dahulu',
  done_text: 'Maklumat anda telah disimpan dalam CMS. Pihak kami akan menghubungi anda untuk taklimat, InsyaAllah.',
  footer_quote: '…dan berjihadlah kamu dengan harta dan dirimu di jalan Allah. Yang demikian itu adalah lebih baik bagimu, jika kamu mengetahui.',
  footer_quote_cite: 'Surah al-Taubah: 41',
}

export const transparency = {
  spending_title: 'Perbelanjaan tahunan',
  spending_lead: 'Merangkumi keperluan asas pelajar, makan minum, gaji kakitangan, utiliti, penyelenggaraan premis dan pengangkutan.',
  page_title: 'Perbelanjaan Tahunan & Laporan Rasmi',
  areas_title: 'Ke mana dana disalurkan',
  areas_lead: 'Lapan bidang utama perbelanjaan yang dibiayai melalui dana sumbangan orang ramai, zakat dan Penaung Dakwah.',
  areas: [
    'Keperluan asas pelajar mualaf',
    'Program dakwah lapangan',
    'Pendidikan & bahan dakwah',
    'Utiliti & penyelenggaraan',
    'Pengangkutan pelajar & program dakwah',
    'Program kebajikan & sumbangan mualaf tempatan',
    'Gaji kakitangan di semua centre',
    'Pengurusan & berkaitan',
  ].map((name) => ({ name })),
  reports_title: 'Laporan untuk dimuat turun',
  reports_lead: 'Muat turun laporan aktiviti, kewangan berkala dan profil rasmi pertubuhan dalam format PDF.',
  reports_caption: 'Dikemas kini setiap 3 bulan.',
  trust_title: 'Anda boleh semak sendiri',
  trust_items: [
    { title: 'Laporan aktiviti', text: 'Setiap 3 bulan.' },
    { title: 'Laporan kewangan', text: 'Setiap 3 bulan.' },
    { title: 'Lawatan ke lapangan', text: 'Penyumbang boleh melawat pusat di Utara atau Selatan Thailand.' },
    { title: 'Taklimat berkala', text: 'Secara jemputan atau dalam talian.' },
    { title: 'Hubungi pihak berkaitan', text: 'AJK, penasihat atau badan seperti MAIPs dan ROS.' },
    { title: 'Ikuti di media sosial', text: 'Aktiviti terkini di Facebook dan TikTok.' },
  ],
}

export const ajkPage = {
  title: 'AJK Tertinggi & Penasihat',
  lead: 'Barisan pengurusan dan penasihat yang mengemudi amanah dakwah, pendidikan dan kebajikan Pertubuhan Ar Rahmah Malaysia.',
  ajk_title: 'AJK Tertinggi Ar Rahmah Malaysia',
  penasihat_title: 'Penasihat Ar Rahmah',
}

export const centres = [
  { name: 'Phayao Islamic Centre', region: 'Phayao, Utara Thailand', students: 58, note: 'Sekolah rendah & asrama' },
  { name: 'Pangsa Islamic Centre', region: 'Chiang Rai, Utara Thailand', students: 71, note: 'Sekolah rendah & bimbingan' },
  { name: 'Wiang Mok Islamic Centre', region: 'Chiang Rai, Utara Thailand', students: 21, note: 'Sekolah rendah & asrama' },
  { name: 'Saiburi Islamic Centre', region: 'Pattani, Selatan Thailand', students: 10, note: 'Peringkat menengah & universiti' },
]

export const spending: { year: number; amount: number; type: 'actual' | 'projection' }[] = [
  { year: 2021, amount: 601748.5, type: 'actual' },
  { year: 2022, amount: 346039.6, type: 'actual' },
  { year: 2023, amount: 405876.0, type: 'actual' },
  { year: 2024, amount: 370100.0, type: 'actual' },
  { year: 2025, amount: 461722.45, type: 'actual' },
  { year: 2026, amount: 550000, type: 'projection' },
  { year: 2027, amount: 600000, type: 'projection' },
  { year: 2028, amount: 700000, type: 'projection' },
  { year: 2029, amount: 850000, type: 'projection' },
  { year: 2030, amount: 1000000, type: 'projection' },
]

export const news: {
  /** Old static-site id (berita.html?id=n1). */
  legacy_id: string
  title: string
  category: 'Pendidikan' | 'Dakwah' | 'Kebajikan' | 'Malaysia' | 'Pengumuman'
  date: string
  status: 'published' | 'draft'
  author: string
  image: string
  summary: string
  body: string
}[] = [
  {
    legacy_id: 'n1',
    title: 'Program Qurban Chiang Rai 2025',
    category: 'Kebajikan',
    date: '2025-06-08',
    status: 'published',
    author: 'Md Isa Daud',
    image: 'qurban.jpg',
    summary: 'Program korban tahunan yang dijalankan sejak 2013 bersama sukarelawan dari Malaysia.',
    body: 'Contoh isi berita. Admin menulis isi penuh berita di sini dari CMS.\n\nSetiap perenggan dipisahkan dengan baris kosong.',
  },
  {
    legacy_id: 'n2',
    title: 'Agihan beras kepada keluarga mualaf',
    category: 'Kebajikan',
    date: '2025-03-15',
    status: 'published',
    author: 'Saiful Nizar Abd Rahim',
    image: 'beras.jpg',
    summary: 'Barang keperluan asas diagihkan kepada keluarga pelajar di kampung pedalaman.',
    body: 'Contoh isi berita. Admin menulis isi penuh berita di sini dari CMS.',
  },
  {
    legacy_id: 'n3',
    title: 'Persembahan pelajar di majlis komuniti',
    category: 'Pendidikan',
    date: '2025-01-20',
    status: 'published',
    author: 'Saiful Nizar Abd Rahim',
    image: 'majlis.jpg',
    summary: 'Pelajar Islamic Centre tampil di hadapan masyarakat setempat.',
    body: 'Contoh isi berita. Admin menulis isi penuh berita di sini dari CMS.',
  },
  {
    legacy_id: 'n4',
    title: 'Program khatan tahunan di Sabah',
    category: 'Malaysia',
    date: '2025-12-01',
    status: 'draft',
    author: 'Saiful Nizar Abd Rahim',
    image: 'pelajar.jpg',
    summary: 'Aktiviti dakwah dan kebajikan Ar Rahmah di Malaysia.',
    body: 'Draf. Belum diterbitkan.',
  },
]

export const reports = [
  { title: 'Laporan aktiviti & kewangan · Suku 3, 2026', size: '2.1 MB', public: true },
  { title: 'Laporan aktiviti & kewangan · Suku 2, 2026', size: '1.8 MB', public: true },
  { title: 'Profil pertubuhan (booklet)', size: '5.9 MB', public: true },
]

export const tiers = [
  { name: 'Penaung Utama', amount: 100000, note: 'setahun dan ke atas', order: 1 },
  { name: 'Penaung Platinum', amount: 50000, note: 'setahun dan ke atas', order: 2 },
  { name: 'Penaung Emas', amount: 30000, note: 'setahun dan ke atas', order: 3 },
]

export const committee: {
  name: string
  position: string
  group: 'ajk' | 'penasihat'
  job: string
  phone: string
  photo: string
  /** Zoom the photo in (.ajk-photo.tight), tuned for the Pengerusi's photo. */
  photo_tight?: boolean
  order: number
}[] = [
  { name: 'Amir Hamzah bin Abdul Hashim', position: 'Pengerusi', group: 'ajk', job: 'Pesara / Ahli Politik', phone: '+6013 432 6592', photo: 'pengerusi.jpg', photo_tight: true, order: 1 },
  { name: 'Mansor bin Abdullah', position: 'Timbalan Pengerusi', group: 'ajk', job: 'Ahli Perniagaan', phone: '+6013 518 8897', photo: 'ajk-mansor.png', order: 2 },
  { name: 'Md Isa bin Daud', position: 'Setiausaha Agung', group: 'ajk', job: 'Consultant', phone: '+6012 475 8876', photo: 'ajk-mdisa.png', order: 3 },
  { name: 'Saiful Nizar bin Abd Rahim', position: 'Timbalan Setiausaha', group: 'ajk', job: 'Ahli Perniagaan', phone: '+6019 447 8250', photo: 'ajk-saiful.jpeg', order: 4 },
  { name: 'Zakaria bin M Hj Mydin', position: 'Bendahari', group: 'ajk', job: 'Ahli Perniagaan', phone: '+6012 410 1696', photo: 'ajk-zakaria.png', order: 5 },
  { name: 'Datuk Abd Rasyid bin Idris', position: 'Penasihat Ar Rahmah', group: 'penasihat', job: 'Ahli Perniagaan', phone: '+6019 456 1000', photo: 'penasihat-rasyid.png', order: 1 },
  { name: 'Dr Ahmad Zaki Napalen', position: 'Penasihat Ar Rahmah', group: 'penasihat', job: 'Pengarah Darul Ma’aref, Yala, Thailand', phone: '+66 86 963 4192', photo: 'penasihat-zaki.jpeg', order: 2 },
]

export const enquiries = [
  { name: 'Contoh: Syarikat ABC Sdn Bhd', org: 'Syarikat ABC Sdn Bhd', tel: '012 345 6789', email: 'abc@contoh.my', tier: 'Penaung Emas', msg: 'Mohon taklimat.', status: 'Baharu' as const, date: '2026-11-20' },
  { name: 'Contoh: Yayasan XYZ', org: 'Yayasan XYZ', tel: '019 876 5432', email: 'xyz@contoh.my', tier: 'Belum pasti, mahu taklimat dahulu', msg: '', status: 'Baharu' as const, date: '2026-11-22' },
]

export const users: { email: string; password: string; name: string; role: 'super-admin' | 'admin' | 'editor' | 'penulis' }[] = [
  { email: 'admin@arrahmah.local', password: 'demo1234', name: 'Admin Ar Rahmah', role: 'super-admin' },
  // Demo accounts to test the other roles (names from data.js admins).
  { email: 'editor@arrahmah.local', password: 'demo1234', name: 'Zakaria M Hj Mydin', role: 'editor' },
  { email: 'penulis@arrahmah.local', password: 'demo1234', name: 'Saiful Nizar Abd Rahim', role: 'penulis' },
]

/* ---------- Kempen (campaigns). bcl_url stays empty: the client pastes each BCL form link when it is ready. ---------- */
export const campaigns: {
  title: string
  summary: string
  cover: string
  facts: { label: string; value: string }[]
  body: string
  show_on_home: boolean
  status: 'Aktif' | 'Tamat'
  bcl_url?: string
  draft?: boolean
}[] = [
  {
    title: 'Qurban 2027 di Utara Thailand',
    summary:
      'Ibadah korban untuk keluarga mualaf dan pelajar Islamic Centre di Chiang Rai dan Phayao. Daging diagihkan kepada keluarga yang jarang dapat merasa daging sepanjang tahun.',
    cover: 'qurban.jpg',
    facts: [
      { label: 'Lokasi', value: 'Chiang Rai & Phayao' },
      { label: 'Tarikh', value: 'Aidiladha, Mei 2027' },
      { label: 'Penerima', value: 'Keluarga mualaf & pelajar' },
    ],
    body:
      'Setiap tahun, sukarelawan Ar Rahmah menyembelih haiwan korban di kampung-kampung mualaf di wilayah Chiang Rai dan Phayao. Bagi kebanyakan keluarga di sana, inilah satu-satunya masa mereka dapat merasa daging.\n\nAnda boleh menyertai korban dengan satu bahagian lembu atau seekor kambing. Penyembelihan dibuat pada hari raya dan hari tasyrik oleh pendakwah kami, dan gambar serta laporan agihan dikongsi selepas program.\n\nLebihan dana digunakan untuk kos pengangkutan ke kampung pedalaman dan keperluan asrama pelajar.',
    show_on_home: true,
    status: 'Aktif',
  },
  {
    title: 'Ibadah Ramadan pelajar mualaf',
    summary:
      'Juadah berbuka, sahur dan moreh untuk pelajar asrama Islamic Centre sepanjang Ramadan, serta pakaian raya untuk anak-anak.',
    cover: 'kelas.jpg',
    facts: [
      { label: 'Lokasi', value: '4 Islamic Centre' },
      { label: 'Tempoh', value: 'Ramadan, Feb – Mac 2027' },
      { label: 'Penerima', value: '160 pelajar asrama' },
    ],
    body:
      'Bagi ramai pelajar kami, Ramadan di asrama ialah Ramadan pertama mereka sebagai Muslim. Kami mahu mereka merasai bulan ini dengan gembira: berbuka bersama, bersahur, bertarawih dan bertadarus.\n\nSumbangan anda menampung juadah berbuka dan sahur, moreh selepas tarawih, al-Quran dan buku iqra, serta sepasang pakaian raya untuk setiap pelajar.',
    show_on_home: true,
    status: 'Aktif',
  },
  {
    title: 'Bantuan musim sejuk Orang Bukit',
    summary:
      'Selimut, baju panas dan bekalan beras untuk keluarga Orang Bukit di kampung pergunungan ketika suhu malam turun hampir 5°C.',
    cover: 'kebajikan.jpg',
    facts: [
      { label: 'Lokasi', value: 'Kampung pergunungan Phayao' },
      { label: 'Tempoh', value: 'Dis 2026 – Feb 2027' },
      { label: 'Bantuan', value: 'Selimut, baju panas, beras' },
    ],
    body:
      'Musim sejuk di kawasan pergunungan Utara Thailand sangat mencabar. Rumah kayu dan buluh tidak mampu menahan angin sejuk, dan ramai kanak-kanak tidur tanpa selimut yang cukup.\n\nPendakwah kami akan mengagihkan selimut tebal, baju panas dan beras terus dari rumah ke rumah, sambil menziarahi keluarga mualaf yang baru memeluk Islam.',
    show_on_home: false,
    status: 'Aktif',
  },
  {
    // Testing only: never published, so /kempen/ujian-embed-bcl is 404 for visitors. Open it from the admin preview.
    title: 'Ujian embed BCL',
    summary: 'Draf untuk menguji borang BCL dalam halaman kempen. Jangan terbitkan.',
    cover: 'hero.jpg',
    facts: [{ label: 'Nota', value: 'Borang contoh pertubuhan lain' }],
    body: 'Kempen ini hanya untuk ujian. Borang di bawah ialah borang contoh awam dari pertubuhan lain di BCL.',
    show_on_home: false,
    status: 'Aktif',
    bcl_url: 'https://kiswahprihatin.berisalam.net/form/titipan-cahaya-semporna-2-0',
    draft: true,
  },
]

/* ---------- Halaman (page builder): one example page at /hubungi ---------- */
export const contactPage = {
  title: 'Hubungi Kami',
  slug: 'hubungi',
  meta_description: 'Alamat, telefon, WhatsApp dan e-mel Pertubuhan Ar Rahmah Malaysia, serta jawapan kepada soalan lazim tentang sumbangan.',
  hero: {
    heading: 'Hubungi kami',
    text: 'Ada soalan tentang program, sumbangan atau lawatan ke Islamic Centre? Hubungi kami. Kami membalas setiap mesej.',
    image: 'kumpulan.jpg',
  },
  office: {
    heading: 'Pejabat dan talian',
    body:
      'Pertubuhan Ar Rahmah Malaysia\nNo. 7, Tingkat 2, Jalan Permatang Gedong, Taman Sejati Indah, 08000 Sungai Petani, Kedah\n\nMd Isa Daud: +6012 475 8876 (telefon dan WhatsApp)\nZakaria (Mamu Z): +6012 410 1696\n\nE-mel: arrahmahmalaysia@gmail.com',
  },
  faq: [
    {
      question: 'Bagaimana saya mendapat resit sumbangan?',
      answer: 'Selepas pindahan bank, hantar bukti pindahan melalui WhatsApp ke +6012 475 8876. Kami akan menghantar resit kepada anda.',
    },
    {
      question: 'Adakah sumbangan saya layak pelepasan cukai?',
      answer: 'Bayaran zakat melalui MAIPs layak mendapat pelepasan cukai 100%, tertakluk kepada polisi institusi zakat. Sumbangan terus ke akaun pertubuhan tidak termasuk.',
    },
    {
      question: 'Bolehkah saya melawat Islamic Centre di Thailand?',
      answer: 'Boleh. Hubungi kami sekurang-kurangnya sebulan lebih awal supaya kami dapat mengatur jadual, pengangkutan dan penginapan bersama pendakwah tempatan.',
    },
    {
      question: 'Syarikat kami mahu menaja secara berkala. Di mana bermula?',
      answer: 'Lihat program Penaung Dakwah. Penaung menerima laporan setiap suku tahun dan dijemput ke program lapangan.',
    },
  ],
  cta: {
    heading: 'Bersama membina generasi Muslim masa hadapan',
    text: 'Setiap sumbangan menjaga, mendidik dan membimbing anak-anak mualaf di Utara Thailand.',
  },
}
