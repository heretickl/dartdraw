/* Topik Bantuan dan tip kali pertama aplikasi pemarkahan, dalam Bahasa Malaysia: the same keys, topic ids and related ids
   as help.en.js. Istilah dart kekal dalam Bahasa Inggeris (SINGLE, DOUBLE, TREBLE, BULL, MISS). Needs the owner's proofreading. */
var DD_HELP_MS = {
  ui: {
    open: 'Bantuan',
    close: 'Tutup',
    allTopics: 'Semua topik',
    search: 'Cari bantuan',
    noResults: 'Tiada yang sepadan. Cuba perkataan lain.',
    related: 'Berkaitan',
    gameKept: 'Permainan anda disimpan. Tutup Bantuan untuk teruskan.',
    gotIt: 'Faham',
    moreHelp: 'Bantuan lanjut',
    help: 'Bantuan',
    tipsAgain: 'Tunjuk tip semula',
    tipsReset: 'Tip akan ditunjuk semula'
  },
  topics: [
    { id: 'first', title: 'Permainan pertama anda', related: ['setup', 'normal', 'easy'], body: [
      '1. Taip nama kedua-dua pemain.',
      '2. Pilih permainan: 501, Cricket atau Choice (campuran kedua-duanya).',
      '3. Pilih bilangan leg: best of 1, 3, 5, 7 atau 9.',
      '4. Tekan MULAKAN PERMAINAN.',
      '5. Setiap pemain membaling satu dart ke BULL. Tekan pemain yang paling dekat; dia mula leg 1.',
      '6. Selepas setiap giliran, masukkan skor dan tekan MASUKKAN.',
      '7. Apabila seorang pemain menang cukup leg, ringkasan perlawanan dipaparkan. Tekan MAIN SEMULA untuk bermain lagi.'
    ] },
    { id: 'setup', title: 'Menyediakan permainan', related: ['first', 'choice', 'bull'], body: [
      'Taip nama setiap pemain. Pemain 1 biru, Pemain 2 emas.',
      '501: setiap pemain bermula dengan 501 dan mesti tamat pada DOUBLE.',
      'Cricket: tutup 20 hingga 15 dan BULL, dan kumpul mata pada nombor yang belum ditutup oleh lawan.',
      'Choice: setiap leg ialah 501 atau Cricket, ditetapkan di bawah butang best of.',
      'Best of: pemain pertama yang menang lebih separuh daripada leg menang perlawanan.',
      'Had giliran: pilih 10–25 giliran setiap pemain. Apabila had dicapai, baki 501 yang lebih rendah (atau mata Cricket yang lebih banyak) memenangi leg; jika sama, satu giliran tambahan setiap pemain, kemudian yang paling dekat dengan bull.'
    ] },
    { id: 'bull', title: 'Balingan BULL', related: ['first', 'choice'], body: [
      'Sebelum leg 1, setiap pemain membaling satu dart ke BULL.',
      'Tekan pemain yang paling dekat. Dia membaling dahulu dalam leg 1.',
      'Selepas itu, pemain bergilir-gilir memulakan setiap leg.'
    ] },
    { id: 'normal', title: 'Memasukkan jumlah giliran (Mod Biasa)', related: ['easy', 'bust', 'fix'], body: [
      '1. Taip skor pemain dengan tiga dart, kemudian tekan MASUKKAN.',
      '2. Atau tekan skor pantas (26, 41, 45, 60, 85, 100, 121, 140, 180) untuk terus memasukkannya.',
      'Tekan TIADA SKOR jika ketiga-tiga dart tersasar atau ia bust.',
      'Satu giliran tidak boleh melebihi 180. Jumlah yang tidak boleh dibuat dengan tiga dart, seperti 179, memaparkan “Skor itu tidak mungkin.”',
      'Tekan ⌫ untuk memadam satu digit, atau BUAT ASAL untuk membatalkan giliran terakhir.',
      'Tukar ke Mod Mudah dalam tetapan jika anda mahu menekan setiap dart.'
    ] },
    { id: 'easy', title: 'Memasukkan dart satu demi satu (Mod Mudah)', related: ['normal', 'bust', 'fix'], body: [
      '1. Pilih SINGLE, DOUBLE atau TREBLE.',
      '2. Tekan nombor yang terkena. Ia kembali ke SINGLE selepas setiap dart.',
      '3. Selepas tiga dart, tekan MASUKKAN.',
      '25, BULL dan MISS tidak terkesan oleh DOUBLE dan TREBLE: 25 ialah BULL luar, BULL ialah 50, dan dart yang tersasar dipaparkan sebagai M.',
      'Tekan ⌫ untuk membatalkan dart sebelum MASUKKAN, atau BUAT ASAL untuk membatalkan giliran terakhir.',
      'Kotak GILIRAN INI menunjukkan setiap dart, skor setakat ini dan baki selepasnya.'
    ] },
    { id: 'bust', title: 'Bust dan checkout', related: ['normal', 'easy', 'fix'], body: [
      'Bust: skor yang meninggalkan 1, jatuh bawah 0, atau sampai 0 tanpa DOUBLE. Giliran itu tiada skor.',
      'Jika anda memasukkan bust, aplikasi bertanya “TIADA SKOR?”. Tekan TIADA SKOR untuk mengesahkan, atau BATAL untuk menukarnya.',
      'Checkout: apabila pemain tamat pada 0 dengan DOUBLE, aplikasi bertanya dart mana yang menamatkannya (pertama, kedua atau ketiga).',
      'PETUNJUK CHECKOUT (dalam tetapan) mencadangkan cara tamat apabila pemain boleh checkout.'
    ] },
    { id: 'fix', title: 'Membetulkan giliran lepas', related: ['normal', 'easy', 'cricket'], body: [
      'Sebelum MASUKKAN: tekan ⌫ untuk memadam apa yang ditaip atau dart terakhir.',
      'Sejurus selepas MASUKKAN: tekan BUAT ASAL untuk membatalkan giliran terakhir.',
      'Giliran lebih awal: tekan anak panah kembali di atas semasa permainan untuk melihat giliran leg itu. Tekan skor untuk menukarnya. Giliran selepasnya dikira semula.',
      'Selepas permainan disimpan, gilirannya tidak boleh ditukar.'
    ] },
    { id: 'cricket', title: 'Cricket', related: ['fix', 'choice'], body: [
      'Nombornya ialah 20 hingga 15, dan BULL. Tiga tanda menutup satu nombor.',
      'Tekan D di sebelah nombor untuk DOUBLE, T untuk TREBLE, atau nombor itu sendiri untuk SINGLE. BULL tiada TREBLE.',
      'Selepas anda menutup nombor, balingan seterusnya mendapat mata, sehingga lawan menutupnya juga. Nombor yang ditutup oleh kedua-dua pemain dipotong.',
      'Tekan MISS untuk dart yang tidak mendapat apa-apa. Selepas tiga dart, tekan MASUKKAN.',
      'Untuk menang, tutup semua nombor dan dapatkan mata sekurang-kurangnya sama dengan lawan.'
    ] },
    { id: 'choice', title: 'Perlawanan Choice', related: ['setup', 'bull', 'cricket'], body: [
      'Dalam perlawanan Choice, setiap leg ialah 501 atau Cricket.',
      'Semasa persediaan, setiap leg ada suis 501 | CRICKET sendiri. Bahagian yang menyala ialah permainan untuk leg itu.',
      'Leg terakhir ialah penentu: pemain membaling ke BULL sekali lagi. Pemain yang paling dekat memilih: mulakan leg (pemain lain kemudian memilih 501 atau Cricket), atau pilih permainan (pemain lain membaling dahulu).'
    ] },
    { id: 'settings', title: 'Tetapan dan skrin', related: ['normal', 'easy', 'first'], body: [
      'Tekan ikon gear di atas kanan untuk membuka tetapan.',
      'Mod Biasa: taip jumlah setiap giliran. Mod Mudah: tekan setiap dart.',
      'PETUNJUK CHECKOUT: hidup atau mati.',
      'TAMATKAN PERMAINAN INI menghentikan permainan; skornya hilang.',
      'Tunjuk tip semula memaparkan semula tip kali pertama.',
      'Skrin kekal satu saiz untuk peranti anda. Pusingkan telefon atau tablet ke sisi untuk paparan lebar.'
    ] },
    { id: 'over', title: 'Perlawanan tamat', related: ['first', 'fix'], body: [
      'Ringkasan menunjukkan pemenang, purata setiap pemain dan leg.',
      'MAIN SEMULA memainkan permainan yang sama sekali lagi dengan pemain yang sama.',
      'PERMAINAN BAHARU kembali ke persediaan.'
    ] },
    { id: 'login', accounts: true, title: 'Log masuk, atau bermain sebagai tetamu', related: ['scorecard', 'saved'], body: [
      'Log masuk untuk menyimpan permainan ke kad skor anda, atau tekan MAIN SEBAGAI TETAMU untuk bermain tanpa menyimpan.',
      'Baru di sini? Cipta akaun dan sahkan e-mel anda.',
      'Lupa kata laluan? Gunakan pautan di skrin log masuk untuk mendapatkan yang baharu melalui e-mel.'
    ] },
    { id: 'scorecard', accounts: true, title: 'Kad skor anda', related: ['saved', 'friends'], body: [
      'Kad skor anda menunjukkan purata 3 dart untuk 501 dan tanda setiap pusingan untuk Cricket.',
      'Gunakan tab untuk melihat 501, Cricket dan perlawanan anda. Tekan satu perlawanan untuk butirannya.'
    ] },
    { id: 'friends', accounts: true, title: 'Rakan', related: ['scorecard', 'saved'], body: [
      'Tambah rakan melalui e-mel. Jika dia ada akaun, dia menerima permintaan untuk diterima.',
      'Permainan dengan rakan yang dipautkan dikira pada kedua-dua kad skor.',
      'Anda juga boleh menambah rakan tanpa akaun; permainannya dikira untuk anda sahaja.'
    ] },
    { id: 'saved', accounts: true, title: 'Permainan disimpan dan tiada isyarat', related: ['scorecard', 'fix'], body: [
      'Apabila anda log masuk, anda Pemain 1 dan memilih lawan sebelum permainan.',
      'Permainan disimpan apabila perlawanan tamat. Tanpa isyarat, ia disimpan apabila anda dalam talian semula.',
      'Selepas disimpan, gilirannya tidak boleh ditukar.'
    ] }
  ],
  tips: {
    setup: 'Taip kedua-dua nama, pilih permainan dan bilangan leg, kemudian tekan MULAKAN PERMAINAN.',
    bull: 'Setiap pemain membaling satu dart ke BULL. Tekan pemain yang paling dekat.',
    choice: 'Pemain yang paling dekat dengan BULL memilih: mulakan leg, atau pilih permainan.',
    normal: 'Taip jumlah giliran, atau tekan skor pantas, kemudian MASUKKAN.',
    easy: 'Pilih SINGLE, DOUBLE atau TREBLE, kemudian tekan nombor. Tiga dart, kemudian MASUKKAN.',
    cricket: 'Tekan D atau T di sebelah nombor, atau nombor itu untuk SINGLE. Tiga dart, kemudian MASUKKAN.',
    turns: 'Tekan skor untuk menukarnya. Giliran selepasnya dikira semula.',
    over: 'Tekan MAIN SEMULA untuk bermain lagi, atau PERMAINAN BAHARU untuk menukar persediaan.'
  }
};
if (typeof module === 'object' && module.exports) module.exports = DD_HELP_MS;
