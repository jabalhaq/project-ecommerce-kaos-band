export interface Subdistrict {
  id: string;
  name: string;
  postalCode?: string;
}

export interface City {
  id: string;
  name: string;
  postalCode?: string;
  subdistricts: Subdistrict[];
}

export interface Province {
  id: string;
  name: string;
  cities: City[];
}

export const INDONESIA_PROVINCES: Province[] = [
  {
    id: 'dki-jakarta',
    name: 'DKI Jakarta',
    cities: [
      {
        id: 'jkt-selatan',
        name: 'Kota Jakarta Selatan',
        postalCode: '12110',
        subdistricts: [
          { id: 'tebet', name: 'Tebet', postalCode: '12810' },
          { id: 'setiabudi', name: 'Setiabudi', postalCode: '12910' },
          { id: 'kebayoran-baru', name: 'Kebayoran Baru', postalCode: '12110' },
          { id: 'kebayoran-lama', name: 'Kebayoran Lama', postalCode: '12240' },
          { id: 'cilandak', name: 'Cilandak', postalCode: '12430' },
          { id: 'pasar-minggu', name: 'Pasar Minggu', postalCode: '12520' },
          { id: 'jagakarsa', name: 'Jagakarsa', postalCode: '12620' },
          { id: 'mampang-prapatan', name: 'Mampang Prapatan', postalCode: '12790' },
          { id: 'pancoran', name: 'Pancoran', postalCode: '12780' },
          { id: 'pesanggrahan', name: 'Pesanggrahan', postalCode: '12320' },
        ],
      },
      {
        id: 'jkt-pusat',
        name: 'Kota Jakarta Pusat',
        postalCode: '10110',
        subdistricts: [
          { id: 'menteng', name: 'Menteng', postalCode: '10310' },
          { id: 'tanah-abang', name: 'Tanah Abang', postalCode: '10210' },
          { id: 'gambir', name: 'Gambir', postalCode: '10110' },
          { id: 'senen', name: 'Senen', postalCode: '10410' },
          { id: 'cempaka-putih', name: 'Cempaka Putih', postalCode: '10510' },
          { id: 'kemayoran', name: 'Kemayoran', postalCode: '10610' },
          { id: 'sawah-besar', name: 'Sawah Besar', postalCode: '10710' },
          { id: 'johar-baru', name: 'Johar Baru', postalCode: '10560' },
        ],
      },
      {
        id: 'jkt-barat',
        name: 'Kota Jakarta Barat',
        postalCode: '11110',
        subdistricts: [
          { id: 'kebon-jeruk', name: 'Kebon Jeruk', postalCode: '11530' },
          { id: 'grogol-petamburan', name: 'Grogol Petamburan', postalCode: '11440' },
          { id: 'palmerah', name: 'Palmerah', postalCode: '11480' },
          { id: 'kembangan', name: 'Kembangan', postalCode: '11610' },
          { id: 'cengkareng', name: 'Cengkareng', postalCode: '11730' },
          { id: 'kalideres', name: 'Kalideres', postalCode: '11840' },
          { id: 'taman-sari', name: 'Taman Sari', postalCode: '11150' },
          { id: 'tambora', name: 'Tambora', postalCode: '11220' },
        ],
      },
      {
        id: 'jkt-timur',
        name: 'Kota Jakarta Timur',
        postalCode: '13110',
        subdistricts: [
          { id: 'jatinegara', name: 'Jatinegara', postalCode: '13310' },
          { id: 'duren-sawit', name: 'Duren Sawit', postalCode: '13440' },
          { id: 'pulo-gadung', name: 'Pulo Gadung', postalCode: '13220' },
          { id: 'matraman', name: 'Matraman', postalCode: '13120' },
          { id: 'kramat-jati', name: 'Kramat Jati', postalCode: '13510' },
          { id: 'pasar-rebo', name: 'Pasar Rebo', postalCode: '13710' },
          { id: 'ciracas', name: 'Ciracas', postalCode: '13740' },
          { id: 'cipayung', name: 'Cipayung', postalCode: '13840' },
          { id: 'makasar', name: 'Makasar', postalCode: '13570' },
          { id: 'cakung', name: 'Cakung', postalCode: '13910' },
        ],
      },
      {
        id: 'jkt-utara',
        name: 'Kota Jakarta Utara',
        postalCode: '14110',
        subdistricts: [
          { id: 'kelapa-gading', name: 'Kelapa Gading', postalCode: '14240' },
          { id: 'tanjung-priok', name: 'Tanjung Priok', postalCode: '14310' },
          { id: 'penjaringan', name: 'Penjaringan', postalCode: '14440' },
          { id: 'pademangan', name: 'Pademangan', postalCode: '14420' },
          { id: 'koja', name: 'Koja', postalCode: '14220' },
          { id: 'cilincing', name: 'Cilincing', postalCode: '14120' },
        ],
      },
    ],
  },
  {
    id: 'jawa-barat',
    name: 'Jawa Barat',
    cities: [
      {
        id: 'bdg-kota',
        name: 'Kota Bandung',
        postalCode: '40111',
        subdistricts: [
          { id: 'coblong', name: 'Coblong', postalCode: '40132' },
          { id: 'sukajadi', name: 'Sukajadi', postalCode: '40161' },
          { id: 'cidadap', name: 'Cidadap', postalCode: '40142' },
          { id: 'lengkong', name: 'Lengkong', postalCode: '40261' },
          { id: 'sumur-bandung', name: 'Sumur Bandung', postalCode: '40111' },
          { id: 'regol', name: 'Regol', postalCode: '40251' },
          { id: 'buahbatu', name: 'Buahbatu', postalCode: '40286' },
          { id: 'kiaracondong', name: 'Kiaracondong', postalCode: '40285' },
          { id: 'astanaanyar', name: 'Astanaanyar', postalCode: '40241' },
          { id: 'andir', name: 'Andir', postalCode: '40181' },
          { id: 'cicendo', name: 'Cicendo', postalCode: '40171' },
        ],
      },
      {
        id: 'bekasi-kota',
        name: 'Kota Bekasi',
        postalCode: '17111',
        subdistricts: [
          { id: 'bekasi-barat', name: 'Bekasi Barat', postalCode: '17145' },
          { id: 'bekasi-selatan', name: 'Bekasi Selatan', postalCode: '17148' },
          { id: 'bekasi-timur', name: 'Bekasi Timur', postalCode: '17111' },
          { id: 'bekasi-utara', name: 'Bekasi Utara', postalCode: '17121' },
          { id: 'pondok-gede', name: 'Pondok Gede', postalCode: '17411' },
          { id: 'jatiasih', name: 'Jatiasih', postalCode: '17423' },
          { id: 'rawallumbu', name: 'Rawalumbu', postalCode: '17115' },
          { id: 'medan-satria', name: 'Medan Satria', postalCode: '17132' },
        ],
      },
      {
        id: 'depok-kota',
        name: 'Kota Depok',
        postalCode: '16411',
        subdistricts: [
          { id: 'pancoran-mas', name: 'Pancoran Mas', postalCode: '16436' },
          { id: 'beji', name: 'Beji', postalCode: '16421' },
          { id: 'sukmajaya', name: 'Sukmajaya', postalCode: '16412' },
          { id: 'cimanggis', name: 'Cimanggis', postalCode: '16452' },
          { id: 'cinere', name: 'Cinere', postalCode: '16514' },
          { id: 'sawangan', name: 'Sawangan', postalCode: '16511' },
          { id: 'tapos', name: 'Tapos', postalCode: '16457' },
        ],
      },
      {
        id: 'bogor-kota',
        name: 'Kota Bogor',
        postalCode: '16111',
        subdistricts: [
          { id: 'bogor-tengah', name: 'Bogor Tengah', postalCode: '16121' },
          { id: 'bogor-timur', name: 'Bogor Timur', postalCode: '16143' },
          { id: 'bogor-utara', name: 'Bogor Utara', postalCode: '16152' },
          { id: 'bogor-barat', name: 'Bogor Barat', postalCode: '16118' },
          { id: 'bogor-selatan', name: 'Bogor Selatan', postalCode: '16132' },
          { id: 'tanah-sareal', name: 'Tanah Sareal', postalCode: '16161' },
        ],
      },
      {
        id: 'bogor-kab',
        name: 'Kabupaten Bogor',
        postalCode: '16911',
        subdistricts: [
          { id: 'cibinong', name: 'Cibinong', postalCode: '16911' },
          { id: 'bojonggede', name: 'Bojonggede', postalCode: '16922' },
          { id: 'gunung-putri', name: 'Gunung Putri', postalCode: '16961' },
          { id: 'cileungsi', name: 'Cileungsi', postalCode: '16820' },
          { id: 'babakan-madang', name: 'Babakan Madang', postalCode: '16810' },
        ],
      },
      {
        id: 'bekasi-kab',
        name: 'Kabupaten Bekasi',
        postalCode: '17530',
        subdistricts: [
          { id: 'cikarang-pusat', name: 'Cikarang Pusat', postalCode: '17530' },
          { id: 'cikarang-utara', name: 'Cikarang Utara', postalCode: '17534' },
          { id: 'cikarang-barat', name: 'Cikarang Barat', postalCode: '17520' },
          { id: 'cikarang-selatan', name: 'Cikarang Selatan', postalCode: '17550' },
          { id: 'tambun-selatan', name: 'Tambun Selatan', postalCode: '17510' },
        ],
      },
      {
        id: 'bandung-kab',
        name: 'Kabupaten Bandung',
        postalCode: '40311',
        subdistricts: [
          { id: 'soreang', name: 'Soreang', postalCode: '40911' },
          { id: 'dayeuhkolot', name: 'Dayeuhkolot', postalCode: '40257' },
          { id: 'baleendah', name: 'Baleendah', postalCode: '40375' },
          { id: 'bojongsoang', name: 'Bojongsoang', postalCode: '40287' },
          { id: 'margahayu', name: 'Margahayu', postalCode: '40225' },
        ],
      },
      {
        id: 'cimahi-kota',
        name: 'Kota Cimahi',
        postalCode: '40511',
        subdistricts: [
          { id: 'cimahi-tengah', name: 'Cimahi Tengah', postalCode: '40525' },
          { id: 'cimahi-utara', name: 'Cimahi Utara', postalCode: '40512' },
          { id: 'cimahi-selatan', name: 'Cimahi Selatan', postalCode: '40532' },
        ],
      },
      {
        id: 'cirebon-kota',
        name: 'Kota Cirebon',
        postalCode: '45111',
        subdistricts: [
          { id: 'kejaksan', name: 'Kejaksan', postalCode: '45123' },
          { id: 'kesambi', name: 'Kesambi', postalCode: '45134' },
          { id: 'harjamukti', name: 'Harjamukti', postalCode: '45142' },
        ],
      },
      {
        id: 'sukabumi-kota',
        name: 'Kota Sukabumi',
        postalCode: '43111',
        subdistricts: [
          { id: 'cikole', name: 'Cikole', postalCode: '43111' },
          { id: 'citamiang', name: 'Citamiang', postalCode: '43141' },
        ],
      },
      {
        id: 'tasikmalaya-kota',
        name: 'Kota Tasikmalaya',
        postalCode: '46111',
        subdistricts: [
          { id: 'cipedes', name: 'Cipedes', postalCode: '46132' },
          { id: 'tawang', name: 'Tawang', postalCode: '46112' },
        ],
      },
    ],
  },
  {
    id: 'banten',
    name: 'Banten',
    cities: [
      {
        id: 'tangerang-kota',
        name: 'Kota Tangerang',
        postalCode: '15111',
        subdistricts: [
          { id: 'tangerang', name: 'Tangerang', postalCode: '15111' },
          { id: 'karawaci', name: 'Karawaci', postalCode: '15115' },
          { id: 'cipondoh', name: 'Cipondoh', postalCode: '15148' },
          { id: 'ciledug', name: 'Ciledug', postalCode: '15151' },
          { id: 'batuceper', name: 'Batuceper', postalCode: '15122' },
          { id: 'pinang', name: 'Pinang', postalCode: '15145' },
        ],
      },
      {
        id: 'tangsel-kota',
        name: 'Kota Tangerang Selatan',
        postalCode: '15310',
        subdistricts: [
          { id: 'serpong', name: 'Serpong', postalCode: '15311' },
          { id: 'serpong-utara', name: 'Serpong Utara', postalCode: '15326' },
          { id: 'pondok-aren', name: 'Pondok Aren', postalCode: '15224' },
          { id: 'ciputat', name: 'Ciputat', postalCode: '15411' },
          { id: 'ciputat-timur', name: 'Ciputat Timur', postalCode: '15419' },
          { id: 'pamulang', name: 'Pamulang', postalCode: '15417' },
          { id: 'setu-tangsel', name: 'Setu', postalCode: '15314' },
        ],
      },
      {
        id: 'tangerang-kab',
        name: 'Kabupaten Tangerang',
        postalCode: '15710',
        subdistricts: [
          { id: 'kelapa-dua', name: 'Kelapa Dua', postalCode: '15810' },
          { id: 'curug', name: 'Curug', postalCode: '15810' },
          { id: 'pasar-kemis', name: 'Pasar Kemis', postalCode: '15560' },
          { id: 'balaraja', name: 'Balaraja', postalCode: '15610' },
          { id: 'cikupa', name: 'Cikupa', postalCode: '15710' },
        ],
      },
      {
        id: 'serang-kota',
        name: 'Kota Serang',
        postalCode: '42111',
        subdistricts: [
          { id: 'serang', name: 'Serang', postalCode: '42116' },
          { id: 'cipocok-jaya', name: 'Cipocok Jaya', postalCode: '42121' },
        ],
      },
      {
        id: 'cilegon-kota',
        name: 'Kota Cilegon',
        postalCode: '42411',
        subdistricts: [
          { id: 'cilegon', name: 'Cilegon', postalCode: '42416' },
          { id: 'kramatwatu', name: 'Kramatwatu', postalCode: '42161' },
        ],
      },
    ],
  },
  {
    id: 'di-yogyakarta',
    name: 'D.I. Yogyakarta',
    cities: [
      {
        id: 'jogja-kota',
        name: 'Kota Yogyakarta',
        postalCode: '55111',
        subdistricts: [
          { id: 'gondokusuman', name: 'Gondokusuman', postalCode: '55221' },
          { id: 'danurejan', name: 'Danurejan', postalCode: '55211' },
          { id: 'jetis-jogja', name: 'Jetis', postalCode: '55231' },
          { id: 'kotagede', name: 'Kotagede', postalCode: '55172' },
          { id: 'kraton', name: 'Kraton', postalCode: '55132' },
          { id: 'mantrijeron', name: 'Mantrijeron', postalCode: '55141' },
          { id: 'umbulharjo', name: 'Umbulharjo', postalCode: '55161' },
          { id: 'wirobrajan', name: 'Wirobrajan', postalCode: '55252' },
        ],
      },
      {
        id: 'sleman-kab',
        name: 'Kabupaten Sleman',
        postalCode: '55281',
        subdistricts: [
          { id: 'depok-sleman', name: 'Depok', postalCode: '55281' },
          { id: 'mlati', name: 'Mlati', postalCode: '55284' },
          { id: 'ngaglik', name: 'Ngaglik', postalCode: '55581' },
          { id: 'gamping', name: 'Gamping', postalCode: '55294' },
          { id: 'kalasan', name: 'Kalasan', postalCode: '55571' },
          { id: 'berbah', name: 'Berbah', postalCode: '55573' },
        ],
      },
      {
        id: 'bantul-kab',
        name: 'Kabupaten Bantul',
        postalCode: '55711',
        subdistricts: [
          { id: 'bantul', name: 'Bantul', postalCode: '55711' },
          { id: 'banguntapan', name: 'Banguntapan', postalCode: '55198' },
          { id: 'sewon', name: 'Sewon', postalCode: '55187' },
          { id: 'kasihan', name: 'Kasihan', postalCode: '55183' },
        ],
      },
      {
        id: 'kulonprogo-kab',
        name: 'Kabupaten Kulon Progo',
        postalCode: '55611',
        subdistricts: [
          { id: 'wates', name: 'Wates', postalCode: '55611' },
          { id: 'pengasih', name: 'Pengasih', postalCode: '55652' },
        ],
      },
      {
        id: 'gunungkidul-kab',
        name: 'Kabupaten Gunungkidul',
        postalCode: '55811',
        subdistricts: [
          { id: 'wonosari', name: 'Wonosari', postalCode: '55812' },
          { id: 'playen', name: 'Playen', postalCode: '55861' },
        ],
      },
    ],
  },
  {
    id: 'jawa-tengah',
    name: 'Jawa Tengah',
    cities: [
      {
        id: 'smg-kota',
        name: 'Kota Semarang',
        postalCode: '50131',
        subdistricts: [
          { id: 'semarang-tengah', name: 'Semarang Tengah', postalCode: '50132' },
          { id: 'semarang-barat', name: 'Semarang Barat', postalCode: '50141' },
          { id: 'semarang-selatan', name: 'Semarang Selatan', postalCode: '50241' },
          { id: 'semarang-timur', name: 'Semarang Timur', postalCode: '50125' },
          { id: 'banyumanik', name: 'Banyumanik', postalCode: '50264' },
          { id: 'pedurungan', name: 'Pedurungan', postalCode: '50192' },
          { id: 'gajahmungkur', name: 'Gajahmungkur', postalCode: '50232' },
        ],
      },
      {
        id: 'solo-kota',
        name: 'Kota Surakarta (Solo)',
        postalCode: '57111',
        subdistricts: [
          { id: 'banjarsari', name: 'Banjarsari', postalCode: '57139' },
          { id: 'jebres', name: 'Jebres', postalCode: '57126' },
          { id: 'laweyan', name: 'Laweyan', postalCode: '57148' },
          { id: 'pasar-kliwon', name: 'Pasar Kliwon', postalCode: '57118' },
          { id: 'serengan', name: 'Serengan', postalCode: '57155' },
        ],
      },
      {
        id: 'banyumas-kab',
        name: 'Kabupaten Banyumas (Purwokerto)',
        postalCode: '53111',
        subdistricts: [
          { id: 'purwokerto-timur', name: 'Purwokerto Timur', postalCode: '53114' },
          { id: 'purwokerto-selatan', name: 'Purwokerto Selatan', postalCode: '53147' },
          { id: 'purwokerto-barat', name: 'Purwokerto Barat', postalCode: '53133' },
          { id: 'purwokerto-utara', name: 'Purwokerto Utara', postalCode: '53121' },
        ],
      },
      {
        id: 'magelang-kota',
        name: 'Kota Magelang',
        postalCode: '56111',
        subdistricts: [
          { id: 'magelang-tengah', name: 'Magelang Tengah', postalCode: '56121' },
          { id: 'magelang-selatan', name: 'Magelang Selatan', postalCode: '56131' },
          { id: 'magelang-utara', name: 'Magelang Utara', postalCode: '56115' },
        ],
      },
      {
        id: 'pekalongan-kota',
        name: 'Kota Pekalongan',
        postalCode: '51111',
        subdistricts: [
          { id: 'pekalongan-barat', name: 'Pekalongan Barat', postalCode: '51117' },
          { id: 'pekalongan-timur', name: 'Pekalongan Timur', postalCode: '51121' },
        ],
      },
      {
        id: 'salatiga-kota',
        name: 'Kota Salatiga',
        postalCode: '50711',
        subdistricts: [
          { id: 'sidorejo', name: 'Sidorejo', postalCode: '50714' },
          { id: 'tingkir', name: 'Tingkir', postalCode: '50742' },
        ],
      },
      {
        id: 'kudus-kab',
        name: 'Kabupaten Kudus',
        postalCode: '59311',
        subdistricts: [
          { id: 'kudus-kota', name: 'Kota Kudus', postalCode: '59313' },
          { id: 'jati', name: 'Jati', postalCode: '59343' },
        ],
      },
    ],
  },
  {
    id: 'jawa-timur',
    name: 'Jawa Timur',
    cities: [
      {
        id: 'sby-kota',
        name: 'Kota Surabaya',
        postalCode: '60111',
        subdistricts: [
          { id: 'gubeng', name: 'Gubeng', postalCode: '60281' },
          { id: 'wonokromo', name: 'Wonokromo', postalCode: '60241' },
          { id: 'tegarsari', name: 'Tegalsari', postalCode: '60261' },
          { id: 'genteng', name: 'Genteng', postalCode: '60275' },
          { id: 'rungkut', name: 'Rungkut', postalCode: '60293' },
          { id: 'sukolilo', name: 'Sukolilo', postalCode: '60111' },
          { id: 'mulyorejo', name: 'Mulyorejo', postalCode: '60115' },
          { id: 'tambaksari', name: 'Tambaksari', postalCode: '60136' },
          { id: 'sawahan', name: 'Sawahan', postalCode: '60251' },
        ],
      },
      {
        id: 'mlg-kota',
        name: 'Kota Malang',
        postalCode: '65111',
        subdistricts: [
          { id: 'klojen', name: 'Klojen', postalCode: '65119' },
          { id: 'lowokwaru', name: 'Lowokwaru', postalCode: '65141' },
          { id: 'blimbing', name: 'Blimbing', postalCode: '65126' },
          { id: 'sukun', name: 'Sukun', postalCode: '65147' },
          { id: 'kedungkandang', name: 'Kedungkandang', postalCode: '65136' },
        ],
      },
      {
        id: 'sidoarjo-kab',
        name: 'Kabupaten Sidoarjo',
        postalCode: '61211',
        subdistricts: [
          { id: 'sidoarjo', name: 'Sidoarjo', postalCode: '61215' },
          { id: 'waru', name: 'Waru', postalCode: '61256' },
          { id: 'gedangan', name: 'Gedangan', postalCode: '61254' },
          { id: 'taman', name: 'Taman', postalCode: '61257' },
        ],
      },
      {
        id: 'gresik-kab',
        name: 'Kabupaten Gresik',
        postalCode: '61111',
        subdistricts: [
          { id: 'gresik', name: 'Gresik', postalCode: '61114' },
          { id: 'kebomas', name: 'Kebomas', postalCode: '61124' },
          { id: 'manyar', name: 'Manyar', postalCode: '61151' },
        ],
      },
      {
        id: 'batu-kota',
        name: 'Kota Batu',
        postalCode: '65311',
        subdistricts: [
          { id: 'batu', name: 'Batu', postalCode: '65311' },
          { id: 'junrejo', name: 'Junrejo', postalCode: '65321' },
          { id: 'bumiaji', name: 'Bumiaji', postalCode: '65331' },
        ],
      },
      {
        id: 'kediri-kota',
        name: 'Kota Kediri',
        postalCode: '64111',
        subdistricts: [
          { id: 'kota', name: 'Kota', postalCode: '64121' },
          { id: 'mojoroto', name: 'Mojoroto', postalCode: '64112' },
        ],
      },
      {
        id: 'jember-kab',
        name: 'Kabupaten Jember',
        postalCode: '68111',
        subdistricts: [
          { id: 'kaliwates', name: 'Kaliwates', postalCode: '68131' },
          { id: 'sumbersari', name: 'Sumbersari', postalCode: '68121' },
        ],
      },
      {
        id: 'banyuwangi-kab',
        name: 'Kabupaten Banyuwangi',
        postalCode: '68411',
        subdistricts: [
          { id: 'banyuwangi', name: 'Banyuwangi', postalCode: '68411' },
          { id: 'rogojampi', name: 'Rogojampi', postalCode: '68462' },
        ],
      },
    ],
  },
  {
    id: 'bali',
    name: 'Bali',
    cities: [
      {
        id: 'dps-kota',
        name: 'Kota Denpasar',
        postalCode: '80111',
        subdistricts: [
          { id: 'denpasar-selatan', name: 'Denpasar Selatan', postalCode: '80221' },
          { id: 'denpasar-barat', name: 'Denpasar Barat', postalCode: '80119' },
          { id: 'denpasar-utara', name: 'Denpasar Utara', postalCode: '80115' },
          { id: 'denpasar-timur', name: 'Denpasar Timur', postalCode: '80235' },
        ],
      },
      {
        id: 'badung-kab',
        name: 'Kabupaten Badung',
        postalCode: '80351',
        subdistricts: [
          { id: 'kuta', name: 'Kuta', postalCode: '80361' },
          { id: 'kuta-utara', name: 'Kuta Utara (Canggu/Kerobokan)', postalCode: '80361' },
          { id: 'kuta-selatan', name: 'Kuta Selatan (Jimbaran/Nusa Dua)', postalCode: '80361' },
          { id: 'mengwi', name: 'Mengwi', postalCode: '80351' },
        ],
      },
      {
        id: 'gianyar-kab',
        name: 'Kabupaten Gianyar',
        postalCode: '80511',
        subdistricts: [
          { id: 'ubud', name: 'Ubud', postalCode: '80571' },
          { id: 'gianyar', name: 'Gianyar', postalCode: '80511' },
          { id: 'sukawati', name: 'Sukawati', postalCode: '80582' },
        ],
      },
      {
        id: 'tabanan-kab',
        name: 'Kabupaten Tabanan',
        postalCode: '82111',
        subdistricts: [
          { id: 'tabanan', name: 'Tabanan', postalCode: '82112' },
          { id: 'kediri-bali', name: 'Kediri', postalCode: '82121' },
        ],
      },
      {
        id: 'buleleng-kab',
        name: 'Kabupaten Buleleng (Singaraja)',
        postalCode: '81111',
        subdistricts: [
          { id: 'buleleng', name: 'Buleleng', postalCode: '81119' },
        ],
      },
    ],
  },
  {
    id: 'sumatera-utara',
    name: 'Sumatera Utara',
    cities: [
      {
        id: 'medan-kota',
        name: 'Kota Medan',
        postalCode: '20111',
        subdistricts: [
          { id: 'medan-baru', name: 'Medan Baru', postalCode: '20153' },
          { id: 'medan-kota', name: 'Medan Kota', postalCode: '20212' },
          { id: 'medan-petisah', name: 'Medan Petisah', postalCode: '20111' },
          { id: 'medan-selayang', name: 'Medan Selayang', postalCode: '20131' },
          { id: 'medan-sunggal', name: 'Medan Sunggal', postalCode: '20128' },
        ],
      },
      {
        id: 'deli-serdang-kab',
        name: 'Kabupaten Deli Serdang',
        postalCode: '20511',
        subdistricts: [
          { id: 'lubuk-pakam', name: 'Lubuk Pakam', postalCode: '20511' },
          { id: 'percut-sei-tuan', name: 'Percut Sei Tuan', postalCode: '20371' },
        ],
      },
      {
        id: 'pematangsiantar-kota',
        name: 'Kota Pematangsiantar',
        postalCode: '21111',
        subdistricts: [
          { id: 'siantar-barat', name: 'Siantar Barat', postalCode: '21111' },
        ],
      },
    ],
  },
  {
    id: 'sumatera-barat',
    name: 'Sumatera Barat',
    cities: [
      {
        id: 'padang-kota',
        name: 'Kota Padang',
        postalCode: '25111',
        subdistricts: [
          { id: 'padang-barat', name: 'Padang Barat', postalCode: '25112' },
          { id: 'padang-timur', name: 'Padang Timur', postalCode: '25121' },
          { id: 'padang-selatan', name: 'Padang Selatan', postalCode: '25211' },
          { id: 'padang-utara', name: 'Padang Utara', postalCode: '25131' },
        ],
      },
      {
        id: 'bukittinggi-kota',
        name: 'Kota Bukittinggi',
        postalCode: '26111',
        subdistricts: [
          { id: 'guguak-panjang', name: 'Guguk Panjang', postalCode: '26113' },
        ],
      },
    ],
  },
  {
    id: 'riau',
    name: 'Riau',
    cities: [
      {
        id: 'pekanbaru-kota',
        name: 'Kota Pekanbaru',
        postalCode: '28111',
        subdistricts: [
          { id: 'sukajadi-pku', name: 'Sukajadi', postalCode: '28121' },
          { id: 'marpoyan-damai', name: 'Marpoyan Damai', postalCode: '28282' },
          { id: 'tampan', name: 'Tampan', postalCode: '28291' },
          { id: 'rumbai', name: 'Rumbai', postalCode: '28261' },
        ],
      },
      {
        id: 'dumai-kota',
        name: 'Kota Dumai',
        postalCode: '28811',
        subdistricts: [
          { id: 'dumai-kota', name: 'Dumai Kota', postalCode: '28812' },
        ],
      },
    ],
  },
  {
    id: 'kepulauan-riau',
    name: 'Kepulauan Riau',
    cities: [
      {
        id: 'batam-kota',
        name: 'Kota Batam',
        postalCode: '29411',
        subdistricts: [
          { id: 'batam-kota-sub', name: 'Batam Kota', postalCode: '29432' },
          { id: 'lubuk-baja', name: 'Lubuk Baja', postalCode: '29444' },
          { id: 'sekupang', name: 'Sekupang', postalCode: '29422' },
          { id: 'batu-ampar', name: 'Batu Ampar', postalCode: '29451' },
          { id: 'bengkong', name: 'Bengkong', postalCode: '29433' },
        ],
      },
      {
        id: 'tanjungpinang-kota',
        name: 'Kota Tanjungpinang',
        postalCode: '29111',
        subdistricts: [
          { id: 'tanjungpinang-kota-sub', name: 'Tanjungpinang Kota', postalCode: '29111' },
        ],
      },
    ],
  },
  {
    id: 'sumatera-selatan',
    name: 'Sumatera Selatan',
    cities: [
      {
        id: 'palembang-kota',
        name: 'Kota Palembang',
        postalCode: '30111',
        subdistricts: [
          { id: 'ilir-barat-1', name: 'Ilir Barat I', postalCode: '30139' },
          { id: 'ilir-timur-1', name: 'Ilir Timur I', postalCode: '30114' },
          { id: 'bukit-kecil', name: 'Bukit Kecil', postalCode: '30131' },
          { id: 'sukarami', name: 'Sukarami', postalCode: '30151' },
        ],
      },
    ],
  },
  {
    id: 'lampung',
    name: 'Lampung',
    cities: [
      {
        id: 'bandarlampung-kota',
        name: 'Kota Bandar Lampung',
        postalCode: '35111',
        subdistricts: [
          { id: 'tanjung-karang-pusat', name: 'Tanjung Karang Pusat', postalCode: '35111' },
          { id: 'kedaton', name: 'Kedaton', postalCode: '35141' },
          { id: 'sukarame-lpg', name: 'Sukarame', postalCode: '35131' },
        ],
      },
    ],
  },
  {
    id: 'kalimantan-timur',
    name: 'Kalimantan Timur',
    cities: [
      {
        id: 'balikpapan-kota',
        name: 'Kota Balikpapan',
        postalCode: '76111',
        subdistricts: [
          { id: 'balikpapan-kota-sub', name: 'Balikpapan Kota', postalCode: '76111' },
          { id: 'balikpapan-selatan', name: 'Balikpapan Selatan', postalCode: '76115' },
          { id: 'balikpapan-tengah', name: 'Balikpapan Tengah', postalCode: '76122' },
        ],
      },
      {
        id: 'samarinda-kota',
        name: 'Kota Samarinda',
        postalCode: '75111',
        subdistricts: [
          { id: 'samarinda-kota-sub', name: 'Samarinda Kota', postalCode: '75112' },
          { id: 'samarinda-ulu', name: 'Samarinda Ulu', postalCode: '75124' },
          { id: 'sungai-kunjang', name: 'Sungai Kunjang', postalCode: '75126' },
        ],
      },
      {
        id: 'penajam-kab',
        name: 'Kabupaten Penajam Paser Utara (IKN)',
        postalCode: '76141',
        subdistricts: [
          { id: 'sepaku-ikn', name: 'Sepaku (Kawasan Inti IKN)', postalCode: '76148' },
          { id: 'penajam', name: 'Penajam', postalCode: '76141' },
        ],
      },
    ],
  },
  {
    id: 'kalimantan-barat',
    name: 'Kalimantan Barat',
    cities: [
      {
        id: 'pontianak-kota',
        name: 'Kota Pontianak',
        postalCode: '78111',
        subdistricts: [
          { id: 'pontianak-kota-sub', name: 'Pontianak Kota', postalCode: '78112' },
          { id: 'pontianak-selatan', name: 'Pontianak Selatan', postalCode: '78121' },
        ],
      },
    ],
  },
  {
    id: 'kalimantan-selatan',
    name: 'Kalimantan Selatan',
    cities: [
      {
        id: 'banjarmasin-kota',
        name: 'Kota Banjarmasin',
        postalCode: '70111',
        subdistricts: [
          { id: 'banjarmasin-tengah', name: 'Banjarmasin Tengah', postalCode: '70114' },
          { id: 'banjarmasin-selatan', name: 'Banjarmasin Selatan', postalCode: '70247' },
        ],
      },
      {
        id: 'banjarbaru-kota',
        name: 'Kota Banjarbaru',
        postalCode: '70711',
        subdistricts: [
          { id: 'banjarbaru-selatan', name: 'Banjarbaru Selatan', postalCode: '70712' },
        ],
      },
    ],
  },
  {
    id: 'sulawesi-selatan',
    name: 'Sulawesi Selatan',
    cities: [
      {
        id: 'makassar-kota',
        name: 'Kota Makassar',
        postalCode: '90111',
        subdistricts: [
          { id: 'panakkukang', name: 'Panakkukang', postalCode: '90231' },
          { id: 'rappocini', name: 'Rappocini', postalCode: '90222' },
          { id: 'ujung-pandang', name: 'Ujung Pandang', postalCode: '90111' },
          { id: 'tamalanrea', name: 'Tamalanrea', postalCode: '90245' },
          { id: 'biringkanaya', name: 'Biringkanaya', postalCode: '90241' },
        ],
      },
      {
        id: 'gowa-kab',
        name: 'Kabupaten Gowa',
        postalCode: '92111',
        subdistricts: [
          { id: 'somba-opu', name: 'Somba Opu', postalCode: '92111' },
        ],
      },
    ],
  },
  {
    id: 'sulawesi-utara',
    name: 'Sulawesi Utara',
    cities: [
      {
        id: 'manado-kota',
        name: 'Kota Manado',
        postalCode: '95111',
        subdistricts: [
          { id: 'wenang', name: 'Wenang', postalCode: '95111' },
          { id: 'sario', name: 'Sario', postalCode: '95114' },
          { id: 'malalayang', name: 'Malalayang', postalCode: '95162' },
        ],
      },
    ],
  },
  {
    id: 'ntb',
    name: 'Nusa Tenggara Barat (NTB)',
    cities: [
      {
        id: 'mataram-kota',
        name: 'Kota Mataram',
        postalCode: '83111',
        subdistricts: [
          { id: 'mataram', name: 'Mataram', postalCode: '83121' },
          { id: 'cakranegara', name: 'Cakranegara', postalCode: '83231' },
        ],
      },
    ],
  },
  {
    id: 'ntt',
    name: 'Nusa Tenggara Timur (NTT)',
    cities: [
      {
        id: 'kupang-kota',
        name: 'Kota Kupang',
        postalCode: '85111',
        subdistricts: [
          { id: 'ouebobo', name: 'Oebobo', postalCode: '85111' },
          { id: 'kelapa-lima', name: 'Kelapa Lima', postalCode: '85228' },
        ],
      },
    ],
  },
  {
    id: 'papua',
    name: 'Papua',
    cities: [
      {
        id: 'jayapura-kota',
        name: 'Kota Jayapura',
        postalCode: '99111',
        subdistricts: [
          { id: 'jayapura-utara', name: 'Jayapura Utara', postalCode: '99111' },
          { id: 'jayapura-selatan', name: 'Jayapura Selatan', postalCode: '99221' },
          { id: 'abepura', name: 'Abepura', postalCode: '99351' },
        ],
      },
    ],
  },
  {
    id: 'aceh',
    name: 'Aceh',
    cities: [
      {
        id: 'banda-aceh-kota',
        name: 'Kota Banda Aceh',
        postalCode: '23111',
        subdistricts: [
          { id: 'kuta-alam', name: 'Kuta Alam', postalCode: '23121' },
          { id: 'baiturrahman', name: 'Baiturrahman', postalCode: '23241' },
          { id: 'syiah-kuala', name: 'Syiah Kuala', postalCode: '23111' },
        ],
      },
    ],
  },
  {
    id: 'jambi',
    name: 'Jambi',
    cities: [
      {
        id: 'jambi-kota',
        name: 'Kota Jambi',
        postalCode: '36111',
        subdistricts: [
          { id: 'telanaipura', name: 'Telanaipura', postalCode: '36122' },
          { id: 'pasar-jambi', name: 'Pasar Jambi', postalCode: '36111' },
        ],
      },
    ],
  },
  {
    id: 'bengkulu',
    name: 'Bengkulu',
    cities: [
      {
        id: 'bengkulu-kota',
        name: 'Kota Bengkulu',
        postalCode: '38111',
        subdistricts: [
          { id: 'ratu-agung', name: 'Ratu Agung', postalCode: '38223' },
        ],
      },
    ],
  },
  {
    id: 'bangka-belitung',
    name: 'Kepulauan Bangka Belitung',
    cities: [
      {
        id: 'pangkalpinang-kota',
        name: 'Kota Pangkalpinang',
        postalCode: '33111',
        subdistricts: [
          { id: 'taman-sari-pkp', name: 'Taman Sari', postalCode: '33121' },
        ],
      },
    ],
  },
  {
    id: 'kalimantan-tengah',
    name: 'Kalimantan Tengah',
    cities: [
      {
        id: 'palangkaraya-kota',
        name: 'Kota Palangka Raya',
        postalCode: '73111',
        subdistricts: [
          { id: 'pahandut', name: 'Pahandut', postalCode: '73111' },
          { id: 'jekan-raya', name: 'Jekan Raya', postalCode: '73112' },
        ],
      },
    ],
  },
  {
    id: 'kalimantan-utara',
    name: 'Kalimantan Utara',
    cities: [
      {
        id: 'tarakan-kota',
        name: 'Kota Tarakan',
        postalCode: '77111',
        subdistricts: [
          { id: 'tarakan-tengah', name: 'Tarakan Tengah', postalCode: '77113' },
        ],
      },
    ],
  },
  {
    id: 'sulawesi-tengah',
    name: 'Sulawesi Tengah',
    cities: [
      {
        id: 'palu-kota',
        name: 'Kota Palu',
        postalCode: '94111',
        subdistricts: [
          { id: 'palu-timur', name: 'Palu Timur', postalCode: '94111' },
          { id: 'palu-barat', name: 'Palu Barat', postalCode: '94221' },
        ],
      },
    ],
  },
  {
    id: 'sulawesi-tenggara',
    name: 'Sulawesi Tenggara',
    cities: [
      {
        id: 'kendari-kota',
        name: 'Kota Kendari',
        postalCode: '93111',
        subdistricts: [
          { id: 'kendari-barat', name: 'Kendari Barat', postalCode: '93121' },
        ],
      },
    ],
  },
  {
    id: 'gorontalo',
    name: 'Gorontalo',
    cities: [
      {
        id: 'gorontalo-kota',
        name: 'Kota Gorontalo',
        postalCode: '96111',
        subdistricts: [
          { id: 'kota-selatan', name: 'Kota Selatan', postalCode: '96111' },
        ],
      },
    ],
  },
  {
    id: 'sulawesi-barat',
    name: 'Sulawesi Barat',
    cities: [
      {
        id: 'mamuju-kab',
        name: 'Kabupaten Mamuju',
        postalCode: '91511',
        subdistricts: [
          { id: 'mamuju', name: 'Mamuju', postalCode: '91511' },
        ],
      },
    ],
  },
  {
    id: 'maluku',
    name: 'Maluku',
    cities: [
      {
        id: 'ambon-kota',
        name: 'Kota Ambon',
        postalCode: '97111',
        subdistricts: [
          { id: 'sirimau', name: 'Sirimau', postalCode: '97121' },
        ],
      },
    ],
  },
  {
    id: 'maluku-utara',
    name: 'Maluku Utara',
    cities: [
      {
        id: 'ternate-kota',
        name: 'Kota Ternate',
        postalCode: '97711',
        subdistricts: [
          { id: 'ternate-tengah', name: 'Ternate Tengah', postalCode: '97721' },
        ],
      },
    ],
  },
  {
    id: 'papua-barat',
    name: 'Papua Barat',
    cities: [
      {
        id: 'manokwari-kab',
        name: 'Kabupaten Manokwari',
        postalCode: '98311',
        subdistricts: [
          { id: 'manokwari-barat', name: 'Manokwari Barat', postalCode: '98312' },
        ],
      },
    ],
  },
  {
    id: 'papua-barat-daya',
    name: 'Papua Barat Daya',
    cities: [
      {
        id: 'sorong-kota',
        name: 'Kota Sorong',
        postalCode: '98411',
        subdistricts: [
          { id: 'sorong-kota-sub', name: 'Sorong Kota', postalCode: '98411' },
        ],
      },
    ],
  },
  {
    id: 'papua-selatan',
    name: 'Papua Selatan',
    cities: [
      {
        id: 'merauke-kab',
        name: 'Kabupaten Merauke',
        postalCode: '99611',
        subdistricts: [
          { id: 'merauke', name: 'Merauke', postalCode: '99611' },
        ],
      },
    ],
  },
  {
    id: 'papua-tengah',
    name: 'Papua Tengah',
    cities: [
      {
        id: 'nabire-kab',
        name: 'Kabupaten Nabire',
        postalCode: '98811',
        subdistricts: [
          { id: 'nabire', name: 'Nabire', postalCode: '98811' },
        ],
      },
    ],
  },
  {
    id: 'papua-pegunungan',
    name: 'Papua Pegunungan',
    cities: [
      {
        id: 'jayawijaya-kab',
        name: 'Kabupaten Jayawijaya (Wamena)',
        postalCode: '99511',
        subdistricts: [
          { id: 'wamena', name: 'Wamena', postalCode: '99511' },
        ],
      },
    ],
  },
];
