// auth-shared.js - Ortak Kimlik Doğrulama ve LocalStorage Veri Katmanı

// Sürüm ve varsayılan şifre bilgileri
const DB_VERSION = "1798643120000";
const DEFAULT_ADMIN_PASSWORD = "admin123";

// Başlangıç verilerini tanımlayalım
const DEFAULT_PROJECTS = [];

const DEFAULT_MEMBERS = [
    {
        "email": "uye@dernek.org.tr",
        "password": "uye123",
        "fullName": "Ahmet Yılmaz",
        "tcNo": "12345678901",
        "birthPlace": "Ankara",
        "birthDate": "1994-05-12",
        "fatherName": "Mehmet",
        "motherName": "Fatma",
        "maritalStatus": "Bekar",
        "bloodGroup": "A+",
        "disabilityType": "Bedensel",
        "disabilityRatio": "45",
        "gender": "Erkek",
        "phone": "5551234567",
        "education": "Lisans",
        "city": "Ankara",
        "address": "İstasyon Mah. Tüzün Cad. Dış Kapı No: 33 Akaraatlı Apt. İç Kapı No: - Etimesgut / ANKARA / TÜRKİYE",
        "memberNo": "UD-2026-0001",
        "duesDebt": 120,
        "status": "approved"
    }
];

const DEFAULT_ANNOUNCEMENTS = [
    {
        "id": "ann-1798061270801",
        "title": "GÖNÜL KÖPRÜSÜ DERNEĞİMİZDEN MAMAK KAYMAKAMI SAYIN MEHMET NEBİ KAYA'YA ZİYARET",
        "category": "Kurumsal",
        "content": "GÖNÜL KÖPRÜSÜ DERNEĞİMİZDEN MAMAK KAYMAKAMI SAYIN MEHMET NEBİ KAYA'YA ZİYARET\n\n**Gönül Köprüsü Engelli Memur ve İşçi Derneği olarak Mamak Kaymakamı Sayın Mehmet Nebi Kaya'yı makamında ziyaret ederek engelli memur ve işçilerimizin sorunları, çözüm önerileri ve kamu-sivil toplum iş birliği kapsamında hayata geçirilebilecek projeler hakkında istişarelerde bulunduk.**\n\nZiyarete Dernek Başkanımız Erhan Özcan ile Başkan Yardımcılarımız Eşref Karaaslan ve Seyfettin Yeğen katıldı.\n\nGerçekleştirilen ziyarette derneğimizin kuruluş amacı, faaliyetleri, engelli memur ve işçilerimizin çalışma hayatında karşılaştıkları sorunlar ve bu sorunlara yönelik çözüm önerilerimiz hakkında Sayın Kaymakamımıza bilgi verildi.\n\nGörüşmede özellikle;\n\n- Engelli memur ve işçilerimizin çalışma hayatında karşılaştıkları sorunların ele alınacağı **Engelli Kamu Çalışanları İstişare ve Çözüm Çalıştayı** düzenlenmesi konusunda iş birliği yapılması,\n- Engelli bireylere yönelik eğitim, istihdam, sosyal dayanışma ve farkındalık projelerimizin ilgili kamu kurumlarıyla birlikte hayata geçirilmesinin desteklenmesi,\n- Mamak ilçemizde yaşayan engelli bireylerin ve ailelerinin sosyal hayata daha etkin katılımını sağlayacak ortak faaliyetlerin geliştirilmesi,\n\nkonuları kapsamlı şekilde değerlendirildi.\n\nSayın Kaymakamımız Mehmet Nebi Kaya, ziyaretimizden duyduğu memnuniyeti dile getirerek derneğimize çalışmalarında başarılar diledi.\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği olarak Sayın Kaymakamımıza nazik kabulleri, yakın ilgisi ve misafirperverliği dolayısıyla teşekkür ediyoruz.\n\n**Engelleri birlikte aşmak, haklarımızı birlikte savunmak ve daha güçlü bir gelecek inşa etmek için kamu kurumlarımız ve sivil toplum kuruluşlarımızla iş birliği içerisinde çalışmaya devam edeceğiz.**\n\n**GÖNÜL KÖPRÜSÜ ENGELLİ MEMUR VE İŞÇİ DERNEĞİ**",
        "image": "cover-haber-1798061163701-183.jpg",
        "imagePosition": "top",
        "image1": "cover-haber-1798061186476-2.jpg",
        "image1Position": "gallery",
        "image2": "",
        "image2Position": "gallery",
        "image3": "",
        "image3Position": "gallery",
        "image4": "",
        "image4Position": "gallery",
        "image5": "",
        "image5Position": "gallery",
        "image6": "",
        "image6Position": "gallery",
        "image7": "",
        "image7Position": "gallery",
        "updatedViaAdmin": true,
        "date": "2026-12-23"
    },
    {
        "id": "ann-1798061266595",
        "title": "GÖNÜL KÖPRÜSÜ DERNEĞİMİZDEN MAMAK KAYMAKAMI SAYIN MEHMET NEBİ KAYA'YA ZİYARET",
        "category": "Kurumsal",
        "content": "GÖNÜL KÖPRÜSÜ DERNEĞİMİZDEN MAMAK KAYMAKAMI SAYIN MEHMET NEBİ KAYA'YA ZİYARET\n\n**Gönül Köprüsü Engelli Memur ve İşçi Derneği olarak Mamak Kaymakamı Sayın Mehmet Nebi Kaya'yı makamında ziyaret ederek engelli memur ve işçilerimizin sorunları, çözüm önerileri ve kamu-sivil toplum iş birliği kapsamında hayata geçirilebilecek projeler hakkında istişarelerde bulunduk.**\n\nZiyarete Dernek Başkanımız Erhan Özcan ile Başkan Yardımcılarımız Eşref Karaaslan ve Seyfettin Yeğen katıldı.\n\nGerçekleştirilen ziyarette derneğimizin kuruluş amacı, faaliyetleri, engelli memur ve işçilerimizin çalışma hayatında karşılaştıkları sorunlar ve bu sorunlara yönelik çözüm önerilerimiz hakkında Sayın Kaymakamımıza bilgi verildi.\n\nGörüşmede özellikle;\n\n- Engelli memur ve işçilerimizin çalışma hayatında karşılaştıkları sorunların ele alınacağı **Engelli Kamu Çalışanları İstişare ve Çözüm Çalıştayı** düzenlenmesi konusunda iş birliği yapılması,\n- Engelli bireylere yönelik eğitim, istihdam, sosyal dayanışma ve farkındalık projelerimizin ilgili kamu kurumlarıyla birlikte hayata geçirilmesinin desteklenmesi,\n- Mamak ilçemizde yaşayan engelli bireylerin ve ailelerinin sosyal hayata daha etkin katılımını sağlayacak ortak faaliyetlerin geliştirilmesi,\n\nkonuları kapsamlı şekilde değerlendirildi.\n\nSayın Kaymakamımız Mehmet Nebi Kaya, ziyaretimizden duyduğu memnuniyeti dile getirerek derneğimize çalışmalarında başarılar diledi.\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği olarak Sayın Kaymakamımıza nazik kabulleri, yakın ilgisi ve misafirperverliği dolayısıyla teşekkür ediyoruz.\n\n**Engelleri birlikte aşmak, haklarımızı birlikte savunmak ve daha güçlü bir gelecek inşa etmek için kamu kurumlarımız ve sivil toplum kuruluşlarımızla iş birliği içerisinde çalışmaya devam edeceğiz.**\n\n**GÖNÜL KÖPRÜSÜ ENGELLİ MEMUR VE İŞÇİ DERNEĞİ**",
        "image": "cover-haber-1798061163701-183.jpg",
        "imagePosition": "top",
        "image1": "cover-haber-1798061186476-2.jpg",
        "image1Position": "gallery",
        "image2": "",
        "image2Position": "gallery",
        "image3": "",
        "image3Position": "gallery",
        "image4": "",
        "image4Position": "gallery",
        "image5": "",
        "image5Position": "gallery",
        "image6": "",
        "image6Position": "gallery",
        "image7": "",
        "image7Position": "gallery",
        "updatedViaAdmin": true,
        "date": "2026-12-23"
    },
    {
        "id": "ann-1796691293308",
        "title": "Milli Eğitim Bakanlığı Personel Genel Müdürü Sn. Bülent ÇİFTÇİ'yi, Dernegimiz Genel Başkanı Erhan ÖZCAN ve Ş.Urfa Temsilcimiz Mehmet YILDIZ makamında ziyaret etti.",
        "category": "Kurumsal",
        "content": "Milli Eğitim Bakanlığı Personel Genel Müdürü Sn. Bülent ÇİFTÇİ'yi, Dernegimiz Genel Başkanı Erhan ÖZCAN ve Ş.Urfa Temsilcimiz Mehmet YILDIZ makamında ziyaret etti.\n\nDerneğimiz hk kendilerini bilgilendirdikten sonra \nDerneğimiz üyesi olan kıymetli öğretmenlerimizin, büro çalışanı memur ve sözleşmeli kardeşlerimizin sorunları ve talepleri hakkında istişarelerimiz gerçekleşti. Sn ÇİFTÇİ engelli personelden gelen sorunların ve gelen taleplerin çözülmesi için gayret gösterdiklerini ifade etti. Ekstra sorun, öneri ve talep durumunda tekrar görüşme dileğimiz sonrası ziyaretimizi sonlandırdık, Sn ÇİFTÇİ'ye misafirperverliği için teşekkür ediyoruz.",
        "image": "cover-haber-1796691193604-374.jpg",
        "imagePosition": "top",
        "image1": "cover-haber-1796691218291-231.jpg",
        "image1Position": "gallery",
        "image2": "",
        "image2Position": "gallery",
        "image3": "",
        "image3Position": "gallery",
        "image4": "",
        "image4Position": "gallery",
        "image5": "",
        "image5Position": "gallery",
        "image6": "",
        "image6Position": "gallery",
        "image7": "",
        "image7Position": "gallery",
        "updatedViaAdmin": true,
        "date": "2026-12-08"
    },
    {
        "id": "ann-1796639348724",
        "title": "3 ARALIK DÜNYA ENGELLİLER GÜNÜ KUTLAMA GÜNÜ DEĞİLDİR.",
        "category": "Kurumsal",
        "content": "3 ARALIK DÜNYA ENGELLİLER GÜNÜ KUTLAMA GÜNÜ DEĞİLDİR.\n\n3 Aralık Dünya Engelliler Günü; kutlama, tebrik etme, yılda bir gün hatırlama ya da engelli bireyleri ziyaret edip onlara acıma günü değildir. Bu gün, toplumun aynaya bakma ve kendi vicdanıyla yüzleşme günüdür. Çünkü 3 Aralık’ın asıl anlamı, engelli bireylerin yaşadığı sorunlara dikkat çekmek, haklarını hatırlatmak ve kalıcı çözümler için sorumluluk almaktır.\n\nPeki, yılın geri kalan 364 gününde ne yaptınız?\n\nEngelli derneklerinin, spor kulüplerinin kapısını kaç kez çaldınız? Bir engelli bireyin hâlini, hatırını gerçekten merak ettiniz mi? Günlük yaşamda haklarına saygı gösterdiniz mi? Yoksa işinize geldiğinde onların hakkını görmezden mi geldiniz?\n\nEngelli bireylere ayrılmış otoparkları boş bıraktınız mı? Hayır! Aracınızı park edip birkaç dakikalığına da olsa onların yaşamını zorlaştırdınız. Engelli tuvaletlerini kullanmaktan kaçındınız mı? Çoğu zaman hayır; ihtiyacı olmayan insanlar bu alanları işgal etti. Hastanede, bankada ya da başka bir kurumda engelli bir vatandaşın öncelik hakkını tanıyıp sıranızı verdiniz mi? Engelli rampasının önüne aracınızı park ederek bir insanın yolunu kapattığınız olmadı mı?\n\nBunlar birkaç örnek. Kaldırımları işgal edenler, erişilebilir olmayan binalar, çalışmayan asansörler, toplu taşımadaki engeller ve hâlâ çözüm bekleyen sayısız sorun…\n\nŞimdi soruyorum: Siz hangi 3 Aralık’tan, hangi farkındalıktan söz ediyorsunuz?\n\nBir salonda birkaç konuşma, iki davul bir zurna, bir halay, birkaç çiçek, alkışlar ve fotoğraflar… Sonra herkes evine, hayat eski düzenine. Peki ya o fotoğrafların arkasında kalan gerçek hayat? Her gün mücadele etmek zorunda bırakılan insanlar, karşılanmayan ihtiyaçlar ve kâğıt üzerinde kalan haklar ne olacak?\n\nBelediyelerden kamu kurumlarına, işverenlerden komşularımıza kadar herkesin payına düşen bir sorumluluk var. Erişilebilir kaldırımlar yapmak, rampaları açık tutmak, toplu taşımayı herkes için kullanılabilir hâle getirmek, istihdamda fırsat eşitliği sağlamak ve engelli spor kulüplerini yalnızca özel günlerde değil, yıl boyunca desteklemek bir lütuf değildir. Bunlar, eşit yaşam hakkının gereğidir. Üstelik bu sorumluluk yalnızca yöneticilerin değil, hepimizin sorumluluğudur. Unutmayalım: erişilebilir bir şehir, herkes için daha yaşanabilir bir şehirdir. Bunu artık anlayalım.\n\nEngelli bireylerin ihtiyacı acınmak değil; eşit yurttaş olarak görülmek, haklarına saygı duyulması ve bağımsız yaşayabilecekleri koşulların sağlanmasıdır. Farkındalık, bir günlük törenle değil, 365 gün süren davranışlarla ölçülür.\n\n3 Aralık’ta güzel sözler söylemek kolay. Asıl mesele, 4,5,6,7 Aralık sabahı da aynı duyarlılığı gösterebilmektir. Bu nedenle bugün kutlama mesajlarından önce, samimi bir özeleştiriye ve somut adımlara ihtiyacımız var.\n\nBana 3 Aralık’ı kutlamaktan söz etmeyin; önce yıl boyunca ne yaptığımızı konuşalım. Çünkü farkındalık, alkışla değil, hakka saygıyla başlar.\n\nMehmet Veysi FIRAT",
        "image": "https://i.ibb.co/hxdPT38h/d8607d97119b.jpg",
        "imagePosition": "top",
        "image1": "https://i.ibb.co/hxdPT38h/d8607d97119b.jpg",
        "image1Position": "gallery",
        "image2": "",
        "image2Position": "gallery",
        "image3": "",
        "image3Position": "gallery",
        "image4": "",
        "image4Position": "gallery",
        "image5": "",
        "image5Position": "gallery",
        "image6": "",
        "image6Position": "gallery",
        "image7": "",
        "image7Position": "gallery",
        "updatedViaAdmin": true,
        "date": "2026-12-07"
    },
    {
        "id": "ann-1796586066112",
        "title": "KAMPIMIZA KATILAN VE KATILMAK İSTEYİPTE ARAMIZDA OLAMAYAN TÜM DOSTLARIMIZA GÖNÜLDEN TEŞEKKÜR EDİYORUZ.",
        "category": "Kurumsal",
        "content": "Kıymetli yol arkadaşlarımız,\n\nHatay Arsuz Uluçınar Kampı süresince göstermiş olduğunuz uyum, hoşgörü, anlayış ve gönül zenginliğiniz için her birinize ayrı ayrı teşekkür ediyoruz.\n\nGüler yüzünüz, samimiyetiniz, birlik ve beraberlik içerisindeki duruşunuz bizlere güç ve kuvvet verdi. Bu güzel birliktelik, gelecekte daha büyük hedeflere ulaşmak için çalışma azmimizi ve heyecanımızı daha da artırdı.\n\nİnşallah daha nice güzel organizasyonlarda, aynı gönül bağı ve dayanışma içerisinde yeniden bir araya gelmek dileğiyle…\n\nBu süreçte istemeden de olsa bir kusurumuz veya hatamız olduysa affınıza sığınıyoruz. Hepinizden hakkınızı helal etmenizi rica ediyoruz. Bizden yana da tüm haklarımız helal olsun.\n\nYolda olan ve yola çıkacak olan tüm dostlarımıza hayırlı yolculuklar diliyor, evlerine sağ salim ulaşanlara aileleriyle birlikte sağlık, huzur ve mutluluklar temenni ediyoruz.\n\nİYİ Kİ VARSINIZ, İYİ Kİ SİZLERİ TANIMIŞIZ!\n\nUnutmayalım ki bizleri bir araya getiren yalnızca bir kamp değil, gönüller arasında kurduğumuz güçlü bir köprüdür.\n\nSevgi, saygı ve gönül dolusu muhabbetlerimizle…\n\nGÖNÜL KÖPRÜSÜ ENGELLİ MEMUR VE İŞÇİ DERNEĞİ YÖNETİMİ A.\n\nGenel Başkan\nErhan ÖZCAN\n\nKampın tahsisi için Gençlik ve Spor Bakanlığımıza, degerli yol ve dava arkadaşımız Ayhan ŞAHİN'e, kamp Şefi Sn Emre beye, liderlere, yemekhane ve güvenlik çalışanlarınada gönülden TEŞEKKÜR edoyoruz. SAĞ OLUN VAR OLUN...",
        "image": "https://i.ibb.co/SXM15f70/cdabb001e628.jpg",
        "imagePosition": "top",
        "image1": "https://i.ibb.co/GfhM8r3g/d8e2eb89bbb6.jpg",
        "image1Position": "gallery",
        "image2": "https://i.ibb.co/Z18qt61t/1d83c1cee785.jpg",
        "image2Position": "gallery",
        "image3": "https://i.ibb.co/r2R80ZQC/4dbcd614d05b.jpg",
        "image3Position": "gallery",
        "image4": "https://i.ibb.co/0VsFNZgx/2e878ddbb786.jpg",
        "image4Position": "gallery",
        "image5": "https://i.ibb.co/CpRDKRnL/0ab4bd03798a.jpg",
        "image5Position": "gallery",
        "image6": "https://i.ibb.co/HDsS2D27/7492670607b3.jpg",
        "image6Position": "gallery",
        "image7": "https://i.ibb.co/hRK28wkN/6653d31abd84.jpg",
        "image7Position": "gallery",
        "updatedViaAdmin": true,
        "date": "2026-12-06"
    },
    {
        "id": "ann-1796569007705",
        "title": "ENGELSİZ YARINLAR FEDERASYONU'NUN AÇILIŞ TÖRENİNE KATILIM SAĞLADIK.",
        "category": "Kurumsal",
        "content": "ENGELSİZ YARINLAR FEDERASYONU'NUN AÇILIŞ TÖRENİNE KATILIM SAĞLADIK.\n\nSn. Ökkeş Mendilli Başkanlığında, 5 derneğin bir araya gelmesiyle kurulan \"Engelsiz Yarınlar Federasyonu'nun\" Konya'da gerçekleştirilen açılış törenine katılım sağladık.\n\nEngelli bireylerin haklarının korunması, toplumsal hayata katılımlarının artırılması ve sivil toplum kuruluşları arasındaki dayanışmanın güçlendirilmesi adına atılan bu anlamlı adımı memnuniyetle karşılıyoruz.\n\nFederasyon Başkanı Sayın Ökkeş Mendilli'yi ve emeği geçen tüm derneklerimizi tebrik ediyor, Engelsiz Yarınlar Federasyonu'na çalışmalarında başarılar diliyoruz.\nBirlikte daha güçlü, engelsiz yarınlara…",
        "image": "https://i.ibb.co/RrNGCd1/17010788613b.jpg",
        "imagePosition": "top",
        "image1": "https://i.ibb.co/cXT4Cz1t/7b15e99a76e3.jpg",
        "image1Position": "gallery",
        "image2": "https://i.ibb.co/N6JkRprK/9424cdc6dee8.jpg",
        "image2Position": "gallery",
        "image3": "",
        "image3Position": "gallery",
        "image4": "",
        "image4Position": "gallery",
        "image5": "",
        "image5Position": "gallery",
        "image6": "",
        "image6Position": "gallery",
        "image7": "",
        "image7Position": "gallery",
        "updatedViaAdmin": true,
        "date": "2026-12-06"
    },
    {
        "id": "ann-politika-belgesi-engelli-haklari",
        "title": "Gönül Köprüsü'nden Engelli Hakları İçin Kapsamlı Politika Belgesi",
        "category": "Kurumsal",
        "content": "“EGÖNÜL KÖPRÜSÜ GENEL BAŞKANI ERHAN ÖZCAN, HATAY ARSUZ'DA 8 MADDELİK POLİTİKA BELGEMİZİ AÇIKLADI\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği Genel Başkanımız Erhan ÖZCAN, Hatay Arsuz Uluçınar Kampı'nda düzenlenen Eğitim ve İstişare Toplantımızda, derneğimizin engelli haklarına yönelik hazırladığı 8 maddelik Politika Belgesi'ni kamuoyuyla paylaştı.\n\nGenel Başkanımız Erhan ÖZCAN, konuşmasına federasyon ve dernek başkanlarımız ile kıymetli yol arkadaşlarımıza ve Gönül Köprüsü'nün güçlü ailesine katılımlarından dolayı teşekkür ederek başladı.\n\nKonuşmasında birlik, beraberlik ve ortak mücadelenin önemine dikkat çeken ÖZCAN;\n\n\"Bugün burada umutlarımızı büyütmek, birlikteliğimizi güçlendirmek ve geleceğe hep birlikte daha güçlü yürümek için bir aradayız. Bugün bizim için sıradan bir buluşma değil; dayanışmanın, kardeşliğin, ortak mücadelenin ve büyük hedeflerin buluştuğu özel bir gündür.\n\nBizler inanıyoruz ki birlik olursak sesimiz daha gür çıkar, omuz omuza verirsek aşamayacağımız hiçbir engel kalmaz!\n\nHedefimiz; engelli bireylerin haklarını daha güçlü savunmak, derneklerimizi federasyon çatısı altında birleştirmek ve konfederasyon yapılanmasıyla ülke genelinde daha güçlü bir temsil gücüne ulaşmaktır.\" ifadelerini kullandı.\n\nGenel Başkanımız ÖZCAN, engelli bireylerin toplumsal yaşamda eşit, bağımsız ve hak temelli bir şekilde yer alabilmesi, engelli bireylerin ve ailelerinin yaşadığı sorunlara kalıcı çözümler üretilmesi amacıyla hazırlanan politika belgesinin sekiz temel başlığını şöyle açıkladı:\n\nPOLİTİKA BELGEMİZİN 8 TEMEL BAŞLIĞI\n\n1. Engelli İstihdamı: Kamuda ve özel sektörde istihdamın artırılması, mevcut istihdam kotalarının etkin şekilde denetlenmesi.\n\n2. Emeklilik ve Sosyal Güvenlik: Engellilerin emeklilik haklarında yaşanan mağduriyetlerin giderilmesi.\n\n3. Erişilebilirlik: Binaların, ulaşımın, kaldırımların ve dijital hizmetlerin herkes için erişilebilir hâle getirilmesi.\n\n4. Eğitim: Engelli çocuk ve gençlere eşit ve nitelikli eğitim imkânlarının sağlanması.\n\n5. Ekonomik Destek: Engelli bireylerin ve ailelerinin yaşam maliyetleri dikkate alınarak destek mekanizmalarının güçlendirilmesi.\n\n6. Engelli Memurlar: Görevde yükselme, unvan değişikliği, tayin ve çalışma koşullarına ilişkin sorunların çözüme kavuşturulması.\n\n7. Girişimcilik: Engelli vatandaşların kendi işlerini kurmalarının ve ekonomik hayata katılımlarının desteklenmesi.\n\n8. Siyasi Temsil: TBMM'de ve yerel yönetimlerde engelli bireylerin karar alma mekanizmalarında daha fazla temsil edilmesi.\n\nGenel Başkanımız Erhan ÖZCAN, bu politika belgesinin yalnızca bir temenni metni olmadığını, önümüzdeki dönemde savunuculuk, kurumsal iş birlikleri ve çözüm odaklı çalışmalarımıza yön verecek bir yol haritası olduğunu vurguladı.\n\nProgram kapsamında Federasyon Başkanımız Sayın Ökkeş MENDİLLİ'ye, Dernek Başkanlarımız Sayın Halil Bey'e, Sayın Veysi Bey'e ve Sayın Ersin Bey'e, tüm misafirlerimize, üyelerimize ve kıymetli yol arkadaşlarımıza katılımları ve katkıları dolayısıyla teşekkür edildi.\n\nPolitika belgesinin açıklanmasının ardından gerçekleştirilen istişare bölümünde katılımcıların görüş, öneri ve talepleri dinlendi. Karşılıklı değerlendirmelerle verimli bir şekilde tamamlanan toplantı, toplu hatıra fotoğrafının çekilmesinin ardından Hatay'ın tarihi ve turistik noktalarına gerçekleştirilen geziyle devam etti.\n\nGönül Köprüsü olarak hedefimiz; daha güçlü örgütlenme, daha etkin temsil ve engelli bireyler için daha eşit, erişilebilir ve adil bir yaşamdır.\n\nBirlikte güçlüyüz, birlikte başaracağız!\n\nGÖNÜL KÖPRÜSÜ ENGELLİ MEMUR VE İŞÇİ DERNEĞİ\n\n@tcbestepe\n@tcailesosyal\n@gencliksporbak\n@gnlkprsu",
        "image": "https://i.ibb.co/ZRTL9DVw/e76e281e819f.jpg",
        "date": "2026-12-03",
        "link": "haber-politika-belgesi-engelli-haklari.html",
        "imagePosition": "top",
        "image1": "cover-ann-politika-belgesi-engelli-haklari-1-1796639723690-578.jpg",
        "image1Position": "gallery",
        "image2": "cover-ann-politika-belgesi-engelli-haklari-2-1796639723703-279.jpg",
        "image2Position": "gallery",
        "image3Position": "gallery",
        "image4": "cover-ann-politika-belgesi-engelli-haklari-4-1796639723717-198.jpg",
        "image4Position": "gallery",
        "image5": "cover-ann-politika-belgesi-engelli-haklari-5-1796639723726-119.jpg",
        "image5Position": "gallery",
        "image6": "cover-ann-politika-belgesi-engelli-haklari-6-1796639723737-382.jpg",
        "image6Position": "gallery",
        "image7": "cover-ann-politika-belgesi-engelli-haklari-6-1796639723737-382.jpg",
        "image7Position": "gallery",
        "image3": "",
        "updatedViaAdmin": true
    },
    {
        "id": "ann-dunya-engelliler-gunu-euas-ziyaret",
        "title": "3 Aralık Dünya Engelliler Günü'nde EÜAŞ Genel Müdürü Sayın Zafer Benli'ye Ziyaret",
        "category": "Kurumsal",
        "content": "Gönül Köprüsü Engelli Memur ve İşçi Derneği olarak, 3 Aralık Dünya Engelliler Günü vesilesiyle EÜAŞ Genel Müdürü Sayın Zafer BENLİ'yi makamında ziyaret ettik.\n\nDerneğimiz Yönetim Kurulu Başkanı Sayın Erhan ÖZCAN ile kıymetli dernek temsilcilerimiz İdris GÖKÇE ve Güven İNCİR'in katılımıyla gerçekleştirilen ziyarette; 3 Aralık Dünya Engelliler Günü'nün taşıdığı anlam ve önem çerçevesinde, engelli bireylerin toplumsal yaşamın her alanında eşit, etkin ve engelsiz bir şekilde yer alabilmelerine yönelik konular ele alındı.\n\nGörüşmede; engelli memur ve işçilerimizin sosyal, kültürel ve mesleki gelişimlerinin desteklenmesi, çalışma hayatında fırsat eşitliğinin güçlendirilmesi, toplumsal farkındalığın artırılması ve bu alanda sivil toplum kuruluşlarının üstlendiği önemli sorumluluklar üzerine karşılıklı fikir alışverişinde bulunuldu.\n\nEngelli bireylerin hak ettikleri yaşam standartlarına ulaşabilmeleri, çalışma hayatında daha güçlü temsil edilmeleri ve toplumsal hayata aktif katılımlarının sağlanması noktasında kamu kurumları ile sivil toplum kuruluşları arasındaki iş birliği ve dayanışmanın büyük önem taşıdığına inanıyoruz.\n\nNazik kabulleri, samimi ilgileri ve misafirperverlikleri dolayısıyla EÜAŞ Genel Müdürü Sayın Zafer BENLİ'ye teşekkür ediyor; engelli bireylerin hayatına değer katacak iş birliklerinin artarak devam etmesini temenni ediyoruz.\n\nBirlikte daha güçlüyüz, birlikte engelsiz yarınlara!",
        "image": "cover-dunya-engelliler-gunu-euas-ziyaret.webp",
        "date": "2026-12-03",
        "link": "haber-dunya-engelliler-gunu-euas-ziyaret.html"
    },
    {
        "id": "ann-msb-148-surekli-isci-alimi",
        "title": "3 ARALIK DÜNYA ENGELLİLER GÜNÜ’NDE HATAY ARSUZ KAMPIMIZ BAŞLADI",
        "category": "Kurumsal",
        "content": "3 ARALIK DÜNYA ENGELLİLER GÜNÜ’NDE HATAY ARSUZ KAMPIMIZ BAŞLADI\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği olarak, 3 Aralık Dünya Engelliler Günü vesilesiyle Hatay Arsuz’da gerçekleştirdiğimiz kamp programında üyelerimiz ve katılımcılarımızla bir araya gelmenin mutluluğunu yaşıyoruz.\n\nDayanışma, kardeşlik, paylaşma ve sosyal kaynaşma duygularımızı pekiştiren kampımız, engelli bireylerin sosyal hayata katılımı ve birlikte güçlü olma anlayışımız açısından anlamlı bir buluşma oluyor\n\nBu güzel organizasyonun gerçekleştirilmesine sağladıkları imkân ve katkılardan dolayı Gençlik ve Spor Bakanlığımıza, Sn. Ayhan ŞAHİN'e, Dernegimiz Yönetimimine koordinatör Seyfettin YEĞEN'e teşekkür ediyor, engelli bireylere yönelik sosyal ve sportif faaliyetlerin artarak devam etmesini temenni ediyoruz.\n\nBirlikte daha güçlüyüz, birlikte engelsiz yarınlara!\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği Yönetimi a.\nGenel Başkan Erhan ÖZCAN",
        "image": "https://i.ibb.co/q36Kx0Wp/12b6687582f7.jpg",
        "date": "2026-11-25",
        "link": "haber-msb-148-surekli-isci-alimi.html",
        "imagePosition": "top",
        "image1": "https://i.ibb.co/q36Kx0Wp/12b6687582f7.jpg",
        "image1Position": "gallery",
        "image2": "https://i.ibb.co/JWy6HF9y/d8b14f7d2110.jpg",
        "image2Position": "gallery",
        "image3": "https://i.ibb.co/S7v1QgSV/63168c85c433.jpg",
        "image3Position": "gallery",
        "image4": "https://i.ibb.co/zhBcGz1W/7f8939a26c67.jpg",
        "image4Position": "gallery",
        "image5": "",
        "image5Position": "gallery",
        "image6": "",
        "image6Position": "gallery",
        "image7": "",
        "image7Position": "gallery",
        "updatedViaAdmin": true
    },
    {
        "id": "ann-engelli-emeklilik-hak-kayiplari",
        "title": "Engelli Emekliliğinde Hak Kayıpları! 2008 Öncesi Sigortalıların Hakları Korunmalıdır!",
        "category": "Kurumsal",
        "content": "Gönül Köprüsü Engelli Memur ve İşçi Derneği olarak; 2008 yılı öncesinde sigorta girişi yapılmış engelli çalışanlarımızın ve vatandaşlarımızın, eski mevzuata göre kazanılmış haklarının korunmasını, mevcut emeklilik sistemindeki haksızlık ve mağduriyetlerin acilen giderilmesini ve telafisi güç hak kayıplarının önlenmesini talep ediyoruz.\n\nTalebimiz Ayrıcalık Değil; Hukuki Güvenlik, Eşitlik ve Sosyal Devlet İlkesidir!\n\nKazanılmış Haklar Dokunulmazdır:\nYıllarca binbir zorlukla kamuda ve özel sektörde alın teri döken engelli kardeşlerimizin emeklilik hakkı, çalışma hayatının en temel teminatıdır. Mevzuat değişikliklerinin geriye dönük mağduriyet yaratması hukuk devleti ve sosyal devlet anlayışıyla bağdaşmamaktadır.\n\nHaklı Taleplerimiz:\n1. 2008 Öncesi Haklar Korunmalıdır: 2008 yılından önce sigortalı olan engelli çalışanların ilk işe giriş tarihindeki şartlara göre emeklilik hakları eksiksiz korunmalıdır.\n2. Eski Mevzuata Göre Haklar Güvence Altına Alınmalıdır: Yasaların geriye yürütülmesi sonucu oluşan haksız uygulamalara son verilmelidir.\n3. Emekliliğine Az Süre Kalanlar Mağdur Edilmemelidir: Yıllarca prim ödeyip emeklilik planlaması yapan sigortalıların emeklilik şartları son anda ağırlaştırılmamalıdır.\n4. Sağlık Raporları Dikkate Alınmalıdır: Sürekli ibareli ve kazanılmış sağlık kurulu raporlarının geçerliliği tartışmaya açılmamalıdır.\n5. Değerlendirme Farklılıkları Giderilmelidir: Kurumlar ve kurullar arasındaki çelişkili maluliyet ve engellilik değerlendirme kriterleri objektif bir standarda bağlanmalıdır.\n6. Reddedilen Başvurular Şeffaf İncelenmelidir: Mağduriyet yaşayan sigortalıların itiraz ve başvuru süreçleri şeffaf, adil ve hızlı bir şekilde sonuçlandırılmalıdır.\n7. Mağduriyetin Boyutu Açıklanmalıdır: İlgili kamu otoriteleri ve SGK, yeni uygulamalar nedeniyle kaç engelli çalışanın etkilendiğini şeffaflıkla kamuoyu ile paylaşmalıdır.\n\nEngelli vatandaşlarımızın haklarını korumak, anayasal bir ödev ve sosyal devlet ilkesinin en birincil gereğidir. Haklarımızı Birlikte Savunalım!",
        "image": "cover-engelli-emeklilik-hak-kayiplari.webp",
        "date": "2026-11-25",
        "link": "haber-engelli-emeklilik-hak-kayiplari.html"
    },
    {
        "id": "ann-ozel-bakim-merkezleri-yonetmelik",
        "title": "Engelli Bireyler ve Aileleri Dikkat! Yeni Özel Bakım Yönetmeliği Yürürlüğe Girdi!",
        "category": "Kurumsal",
        "content": "Engelli bireyleri ve ailelerini doğrudan ilgilendiren önemli mevzuat değişikliği: Engelli Bireylere Yönelik Özel Bakım Merkezleri Yönetmeliği, 7 Ekim 2026 tarihli ve 33393 sayılı Resmî Gazete'de yayımlanarak resmen yürürlüğe girdi.\n\nYayımlanan yeni yönetmelikle birlikte; özel bakım merkezlerinin fiziki ve teknik çalışma koşulları, görev yapacak personelin nitelik ve standartları, denetim ve teftiş mekanizmaları, sunulacak bakım ve rehabilitasyon hizmetleri ile engelli bireylerin kabul ve yerleştirme işlemlerine dair tüm usul ve esaslar günümüz ihtiyaçları doğrultusunda kapsamlı şekilde yeniden düzenlendi.\n\nYeni Yönetmelikte Öne Çıkan Başlıklar:\n• Engelli bireylerin insan onuruna, kişisel mahremiyetine, bağımsız yaşam haklarına ve toplumsal hayata tam ve etkin katılımlarına mutlak saygı gösterilmesi ilkesi pekiştirildi.\n• Kişisel bakım hizmetleri, psikososyal destek programları ve sağlık takibi uygulamalarının standartları yükseltilerek hizmet kalitesinin güvence altına alınması hedeflendi.\n• Merkezlerde istihdam edilecek mesleki personelin yetkinlikleri ve sürekli eğitim zorunlulukları artırıldı.\n• Hizmet alan bireylerin güvenliği ve refahı için denetim kriterleri sıkılaştırıldı ve şeffaflık ilkeleri genişletildi.\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği olarak, engelli bireylerimizi ve fedakâr ailelerini ilgilendiren tüm mevzuat ve yasal düzenlemeleri yakından takip ediyor, haklar konusunda toplumsal bilinç ve farkındalığı artırmak için sahada ve masada aktif mücadelemizi sürdürüyoruz.\n\nUnutmayalım: Engelli bireylerin haklarını bilmesi; bu hakları savunabilmesinin ve koruyabilmesinin en birinci adımıdır.",
        "image": "cover-ozel-bakim-merkezleri-yonetmelik.webp",
        "date": "2026-11-24",
        "link": "haber-ozel-bakim-merkezleri-yonetmelik.html"
    },
    {
        "id": "ann-engelli-istihdam-kamu-yasal-oran",
        "title": "Kamu Kurumlarında Engelli Personel Çalıştırma Zorunluluğu: Yasal Oran %3!",
        "category": "Eğitim & İstihdam",
        "content": "Kamu kurumlarında engelli bireylerin istihdamına ilişkin en temel yasal güvencelerden biri olan 657 sayılı Devlet Memurları Kanunu'nun 53. maddesi, kamu kurum ve kuruluşlarına engelli personel çalıştırma yükümlülüğü getirmektedir.\n\nKanuna göre kamu kurum ve kuruluşları, yurtdışı teşkilatları hariç olmak üzere toplam dolu memur kadrolarının en az %3'ü oranında engelli personel istihdam etmekle yükümlüdür.\n\nEngelli adaylar için yapılan merkezi sınavlar (EKPSS), diğer memur alım sınavlarından ayrı olarak düzenlenmekte; sınav soruları adayların engel grupları, özel ihtiyaçları ve öğrenim düzeyleri titizlikle dikkate alınarak hazırlanmaktadır. İlkokul, ortaokul ve ilgili özel eğitim kurumlarından mezun olan adaylar için ise mevzuatta belirlenen usul ve esaslar doğrultusunda kura yöntemi uygulanmaktadır.\n\nYasal mevzuat yalnızca istihdam kotasını belirlemekle kalmamakta, kamu kurumlarına önemli erişilebilirlik sorumlulukları da yüklemektedir. Buna göre kurumlar, engelli personelin görevlerini layıkıyla ve bağımsız şekilde yerine getirebilmesi için çalışma ortamlarını fiziksel ve dijital olarak erişilebilir hâle getirmek, gerekli ergonomik düzenlemeleri yapmak ve ihtiyaç duyulan yardımcı teknolojik araç ve gereçleri sağlamakla mükelleftir.\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği olarak engelli istihdamının yalnızca kanuni bir zorunluluk değil, aynı zamanda fırsat eşitliğinin, insan onurunun ve sosyal adaletin vazgeçilmez bir gereği olduğunu önemle vurguluyoruz. Tüm kamu kurumlarının yasal istihdam kotalarını eksiksiz doldurması ve çalışma koşullarını hak temelli bir yaklaşımla iyileştirmesi, engelli bireylerin toplumsal ve ekonomik hayata eşit katılımı için hayati önem taşımaktadır.\n\nUnutmayalım: Engelli bireylerin istihdamı bir lütuf veya ayrıcalık değil; anayasal bir hak, yasal bir zorunluluk ve eşit yurttaşlığın en temel gereğidir.",
        "image": "cover-engelli-istihdam-kamu-yasal-oran.webp",
        "date": "2026-11-23",
        "link": "haber-engelli-istihdam-kamu-yasal-oran.html"
    },
    {
        "id": "ann-sivas-tasra-toplantisi",
        "title": "Gönül Köprüsü Taşra Teşkilat Toplantılarına Sivas'ta Start Verildi",
        "category": "Kurumsal",
        "content": "Gönül Köprüsü Derneği olarak, yereldeki teşkilatlanma çalışmalarımıza ve engelli hakları mücadelemize ivme kazandırmak amacıyla başlattığımız Taşra Teşkilat Toplantılarına Sivas'ta start verdik. Tüm Engelliler Derneği, Umut Veren Eller ve Sivas İyilik Derneği ile verimli istişareler gerçekleştirdik.",
        "image": "cover-sivas-tasra-toplantisi.webp",
        "image1": "sivas-tasra-toplantisi-1.webp",
        "image2": "sivas-tasra-toplantisi-2.webp",
        "image3": "sivas-tasra-toplantisi-3.webp",
        "date": "2026-07-04",
        "link": "haber-sivas-tasra-toplantisi.html"
    },
    {
        "id": "ann-eti-maden",
        "title": "Eti Maden İşletmeleri Genel Müdür Yardımcısı Sayın Hüseyin Uyan'a Ziyaret",
        "category": "Kurumsal",
        "content": "Dernek heyetimiz, Eti Maden İşletmeleri Genel Müdür Yardımcısı Sayın Hüseyin UYAN'ı makamında ziyaret ederek çalışmalar ve geleceğe yönelik projeler hakkında görüş alışverişinde bulundu.",
        "image": "cover-eti-maden.webp",
        "image1": "eti-maden-ziyaret-2.webp",
        "date": "2026-06-20",
        "link": "haber-eti-maden-ziyaret.html"
    },
    {
        "id": "ann-sivil-toplum-calistayi",
        "title": "Ankara Sivil Topluma Rehberlik Çalıştayı'na Katılım",
        "category": "Kurumsal",
        "content": "T.C. İçişleri Bakanlığı Sivil Toplumla İlişkiler Genel Müdürlüğü tarafından düzenlenen çalıştaya derneğimizi temsilen Genel Başkanımız ve Genel Başkan Yardımcımız katılım sağlamıştır.",
        "image": "cover-sivil-toplum-calistayi.webp",
        "date": "2026-06-19",
        "link": "haber-sivil-toplum-calistayi.html"
    },
    {
        "id": "ann-euas-ziyaret",
        "title": "EÜAŞ Genel Müdürü Sayın Zafer Benli'ye Teşekkür Ziyareti",
        "category": "Kurumsal",
        "content": "Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirdiğimiz kampa vermiş oldukları destek nedeniyle EÜAŞ Genel Müdürü Sayın Zafer BENLİ'yi makamında ziyaret edip plaket takdim ettik.",
        "image": "cover-euas-ziyaret.webp",
        "image1": "euas-ziyaret-1.webp",
        "image2": "euas-ziyaret-2.webp",
        "date": "2026-06-18",
        "link": "haber-euas-ziyaret.html"
    },
    {
        "id": "ann-tesekkur-belgesi",
        "title": "Değerli Üyelerimize Teşekkür Belgeleri Takdim Edildi",
        "category": "Eğitim",
        "content": "EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirilen Eğitim ve Değerlendirme Kampı son gününde katılımcılarımıza teşekkür belgeleri takdim edildi.",
        "image": "cover-kamp-tesekkur-belgesi.webp",
        "date": "2026-06-17",
        "link": "haber-kamp-tesekkur-belgesi.html"
    },
    {
        "id": "ann-rehberlik-bulusmasi",
        "title": "Ankara Sivil Toplum Rehberlik Buluşması",
        "category": "Kurumsal",
        "content": "Engelli Memur & İşçi Derneği olarak, Ankara Sivil Toplum Rehberlik Buluşmasına dernek heyetimizle iştirak ettik.",
        "image": "cover-sivil-toplum-calistayi.webp",
        "date": "2026-06-16",
        "link": "haber-sivil-toplum-rehberlik-bulusmasi.html"
    },
    {
        "id": "ann-il-baskanlari-toplantisi",
        "title": "Genişletilmiş İl Başkanları Toplantısı Gerçekleştirildi",
        "category": "Kurumsal",
        "content": "Genişletilmiş İl Başkanları Toplantımızı Yönetim Kurulumuz ve 61 il temsilcimizin tamamının katılımı ile gerçekleştirdik.",
        "image": "cover-il-baskanlari-toplantisi.webp",
        "date": "2026-06-15",
        "link": "haber-il-baskanlari-toplantisi.html"
    },
    {
        "id": "ann-il-muduru-ziyaret",
        "title": "Aile ve Sosyal Hizmetler İl Müdürü Sn. Cüneyd Özdemir'e Ziyaret",
        "category": "Kurumsal",
        "content": "Genel Başkanımız Erhan ÖZCAN ve Teşkilatlandırma Başkanımız Seyfettin YEGEN, İl Müdürü Sn. Cüneyd Özdemir'i makamında ziyaret etti.",
        "image": "cover-aile-sosyal-mudur-ziyaret.webp",
        "date": "2026-06-14",
        "link": "haber-aile-sosyal-mudur-ziyaret.html"
    },
    {
        "id": "ann-genel-mudurluk-ziyaret",
        "title": "Genel Müdürlük Ziyareti ve Birlikteliğimiz",
        "category": "Kurumsal",
        "content": "Genel Başkanımız Erhan ÖZCAN ile birlikte Genel Müdürlük makamında gerçekleştirilen ziyaret ve ortak çalışma alanlarımız ele alındı.",
        "image": "cover-genel-mudurluk-ziyaret.webp",
        "date": "2026-06-13",
        "link": "haber-genel-mudurluk-ziyaret.html"
    },
    {
        "id": "ann-saglik-raporlari-yonetmelik",
        "title": "Yeni Sağlık Raporları Yönetmeliği Yürürlüğe Girdi",
        "category": "Kurumsal",
        "content": "Sağlık Bakanlığı, engelli bireylerin sağlık kurulu rapor süreçlerini kolaylaştıran yeni mevzuat ve yönetmeliği yayınladı.",
        "image": "cover-saglik-raporlari-yonetmelik.webp",
        "date": "2026-06-12",
        "link": "haber-saglik-raporlari-yonetmelik.html"
    },
    {
        "id": "ann-meb-ziyaret",
        "title": "MEB Özel Eğitim ve Rehberlik Hizmetleri Genel Müdürü'ne Ziyaret",
        "category": "Eğitim",
        "content": "Genel Başkanımız Erhan ÖZCAN ve heyetimiz, MEB Özel Eğitim ve Rehberlik Hizmetleri Genel Müdürü'nü ziyaret etti.",
        "image": "cover-meb-ziyaret.webp",
        "date": "2026-06-11",
        "link": "haber-meb-ziyaret.html"
    },
    {
        "id": "ann-kamp-ilk-gun",
        "title": "Denizkent Eğitim ve Değerlendirme Kampımızın İlk Günü Başladı",
        "category": "Sosyal",
        "content": "Engelli Memur & İşçi Derneği olarak, Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirdiğimiz Eğitim ve Değerlendirme Kampımızın ilk günü heyecanla başladı.",
        "image": "cover-kamp-ilk-gun.webp",
        "date": "2026-06-10",
        "link": "haber-kamp-ilk-gun.html"
    },
    {
        "id": "ann-kamp-tekne-turu",
        "title": "Kamp Etkinliği: Akdeniz'in Eşsiz Güzelliğinde Tekne Turu",
        "category": "Sosyal",
        "content": "Engelli Memur & İşçi Derneği olarak, EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirdiğimiz Eğitim ve Değerlendirme Kampı katılımcıları Akdeniz'in eşsiz sularında tekne turuna katıldı.",
        "image": "cover-kamp-tekne-turu.webp",
        "date": "2026-06-09",
        "link": "haber-kamp-tekne-turu.html"
    },
    {
        "id": "ann-kamp-istisare-toplantisi",
        "title": "Denizkent Kampı Kapsamında İstişare ve Değerlendirme Toplantısı",
        "category": "Eğitim",
        "content": "Engelli Memur & İşçi Derneği olarak, EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde düzenlediğimiz Eğitim ve Değerlendirme Kampımız kapsamında genişletilmiş istişare toplantısı yapıldı.",
        "image": "cover-kamp-istisare-toplantisi.webp",
        "date": "2026-06-08",
        "link": "haber-kamp-istisare-toplantisi.html"
    },
    {
        "id": "ann-kamp-tanitim-videosu",
        "title": "Mersin Taşucu Denizkent Toplantı ve İstişare Kampı Videosu",
        "category": "Sosyal",
        "content": "Engelli Memur & İşçi Derneği olarak Mersin Silifke Taşucu Denizkent Toplantı ve İstişare Kampımızdan derlediğimiz video bültenimiz yayınlandı.",
        "image": "cover-kamp-tanitim-videosu.webp",
        "date": "2026-06-07",
        "link": "haber-kamp-tanitim-videosu.html"
    },
    {
        "id": "ann-kamp-album",
        "title": "Mersin Taşucu Denizkent Kampı Fotoğraf Albümü",
        "category": "Sosyal",
        "content": "Mersin Silifke Taşucu Denizkent Toplantı ve İstişare Kampımızdan derlediğimiz fotoğraf albümümüz sosyal medya hesaplarımızda yayınlandı.",
        "image": "cover-kamp-album.webp",
        "date": "2026-06-06",
        "link": "haber-kamp-album.html"
    },
    {
        "id": "ann-kamp-canli-muzik",
        "title": "Eğitim Kampımızda Canlı Müzik Eşliğinde Unutulmaz Bir Dayanışma Gecesi",
        "category": "Sosyal",
        "content": "Engelli Memur & İşçi Derneği tarafından EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde düzenlenen Eğitim ve Değerlendirme Kampımız kapsamında canlı müzik etkinliği yapıldı.",
        "image": "cover-kamp-canli-muzik.webp",
        "date": "2026-06-06",
        "link": "haber-kamp-canli-muzik.html"
    }
];

const DEFAULT_COMMENTS = [
    {
        "id": "comm-1",
        "targetId": "ann-tesekkur-belgesi",
        "authorName": "Ahmet Yılmaz",
        "authorEmail": "uye@dernek.org.tr",
        "content": "Kamp gerçekten harikaydı, tüm organizasyon ekibine teşekkür ederim.",
        "date": "2026-06-20 18:30",
        "status": "approved",
        "moderatedByAdmin": false
    }
];

const DEFAULT_SUGGESTIONS = [
    {
        "id": "sug-1",
        "authorName": "Ahmet Yılmaz",
        "authorEmail": "uye@dernek.org.tr",
        "subject": "Tekerlekli Sandalye Rampa Talebi",
        "message": "Dernek binamızın girişindeki rampanın eğimi biraz fazla, düzeltilmesini talep ediyorum.",
        "date": "2026-06-24 15:45"
    }
];

const DEFAULT_SLIDES = [
    {
        "id": "slide-ann-1798061270801",
        "title": "GÖNÜL KÖPRÜSÜ DERNEĞİMİZDEN MAMAK KAYMAKAMI SAYIN MEHMET NEBİ KAYA'YA ZİYARET",
        "category": "Kurumsal",
        "link": "haber-detay.html?id=ann-1798061270801",
        "image": "cover-haber-1798061163701-183.jpg",
        "content": "GÖNÜL KÖPRÜSÜ DERNEĞİMİZDEN MAMAK KAYMAKAMI SAYIN MEHMET NEBİ KAYA'YA ZİYARET\n\n**Gönül Köprüsü Engelli Memur ve İşçi Derneği olarak Mamak Kaymakamı Sayın Mehmet Nebi Kaya'yı makamında ziyaret ederek engelli memur ve işçilerimizin sorunları, çözüm önerileri ve kamu-sivil toplum iş birliği kapsamında hayata geçirilebilecek projeler hakkında istişarelerde bulunduk.**\n\nZiyarete Dernek Başkanımız Erhan Özcan ile Başkan Yardımcılarımız Eşref Karaaslan ve Seyfettin Yeğen katıldı.\n\nGerçekleştirilen ziyarette derneğimizin kuruluş amacı, faaliyetleri, engelli memur ve işçilerimizin çalışma hayatında karşılaştıkları sorunlar ve bu sorunlara yönelik çözüm önerilerimiz hakkında Sayın Kaymakamımıza bilgi verildi.\n\nGörüşmede özellikle;\n\n- Engelli memur ve işçilerimizin çalışma hayatında karşılaştıkları sorunların ele alınacağı **Engelli Kamu Çalışanları İstişare ve Çözüm Çalıştayı** düzenlenmesi konusunda iş birliği yapılması,\n- Engelli bireylere yönelik eğitim, istihdam, sosyal dayanışma ve farkındalık projelerimizin ilgili kamu kurumlarıyla birlikte hayata geçirilmesinin desteklenmesi,\n- Mamak ilçemizde yaşayan engelli bireylerin ve ailelerinin sosyal hayata daha etkin katılımını sağlayacak ortak faaliyetlerin geliştirilmesi,\n\nkonuları kapsamlı şekilde değerlendirildi.\n\nSayın Kaymakamımız Mehmet Nebi Kaya, ziyaretimizden duyduğu memnuniyeti dile getirerek derneğimize çalışmalarında başarılar diledi.\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği olarak Sayın Kaymakamımıza nazik kabulleri, yakın ilgisi ve misafirperverliği dolayısıyla teşekkür ediyoruz.\n\n**Engelleri birlikte aşmak, haklarımızı birlikte savunmak ve daha güçlü bir gelecek inşa etmek için kamu kurumlarımız ve sivil toplum kuruluşlarımızla iş birliği içerisinde çalışmaya devam edeceğiz.**\n\n**GÖNÜL KÖPRÜSÜ ENGELLİ MEMUR VE İŞÇİ DERNEĞİ**",
        "date": "2026-12-23"
    },
    {
        "id": "slide-ann-1798061266595",
        "title": "GÖNÜL KÖPRÜSÜ DERNEĞİMİZDEN MAMAK KAYMAKAMI SAYIN MEHMET NEBİ KAYA'YA ZİYARET",
        "category": "Kurumsal",
        "link": "haber-detay.html?id=ann-1798061266595",
        "image": "cover-haber-1798061163701-183.jpg",
        "content": "GÖNÜL KÖPRÜSÜ DERNEĞİMİZDEN MAMAK KAYMAKAMI SAYIN MEHMET NEBİ KAYA'YA ZİYARET\n\n**Gönül Köprüsü Engelli Memur ve İşçi Derneği olarak Mamak Kaymakamı Sayın Mehmet Nebi Kaya'yı makamında ziyaret ederek engelli memur ve işçilerimizin sorunları, çözüm önerileri ve kamu-sivil toplum iş birliği kapsamında hayata geçirilebilecek projeler hakkında istişarelerde bulunduk.**\n\nZiyarete Dernek Başkanımız Erhan Özcan ile Başkan Yardımcılarımız Eşref Karaaslan ve Seyfettin Yeğen katıldı.\n\nGerçekleştirilen ziyarette derneğimizin kuruluş amacı, faaliyetleri, engelli memur ve işçilerimizin çalışma hayatında karşılaştıkları sorunlar ve bu sorunlara yönelik çözüm önerilerimiz hakkında Sayın Kaymakamımıza bilgi verildi.\n\nGörüşmede özellikle;\n\n- Engelli memur ve işçilerimizin çalışma hayatında karşılaştıkları sorunların ele alınacağı **Engelli Kamu Çalışanları İstişare ve Çözüm Çalıştayı** düzenlenmesi konusunda iş birliği yapılması,\n- Engelli bireylere yönelik eğitim, istihdam, sosyal dayanışma ve farkındalık projelerimizin ilgili kamu kurumlarıyla birlikte hayata geçirilmesinin desteklenmesi,\n- Mamak ilçemizde yaşayan engelli bireylerin ve ailelerinin sosyal hayata daha etkin katılımını sağlayacak ortak faaliyetlerin geliştirilmesi,\n\nkonuları kapsamlı şekilde değerlendirildi.\n\nSayın Kaymakamımız Mehmet Nebi Kaya, ziyaretimizden duyduğu memnuniyeti dile getirerek derneğimize çalışmalarında başarılar diledi.\n\nGönül Köprüsü Engelli Memur ve İşçi Derneği olarak Sayın Kaymakamımıza nazik kabulleri, yakın ilgisi ve misafirperverliği dolayısıyla teşekkür ediyoruz.\n\n**Engelleri birlikte aşmak, haklarımızı birlikte savunmak ve daha güçlü bir gelecek inşa etmek için kamu kurumlarımız ve sivil toplum kuruluşlarımızla iş birliği içerisinde çalışmaya devam edeceğiz.**\n\n**GÖNÜL KÖPRÜSÜ ENGELLİ MEMUR VE İŞÇİ DERNEĞİ**",
        "date": "2026-12-23"
    },
    {
        "id": "slide-ann-1796691293308",
        "title": "Milli Eğitim Bakanlığı Personel Genel Müdürü Sn. Bülent ÇİFTÇİ'yi, Dernegimiz Genel Başkanı Erhan ÖZCAN ve Ş.Urfa Temsilcimiz Mehmet YILDIZ makamında ziyaret etti.",
        "category": "Kurumsal",
        "link": "haber-detay.html?id=ann-1796691293308",
        "image": "cover-haber-1796691193604-374.jpg",
        "content": "Milli Eğitim Bakanlığı Personel Genel Müdürü Sn. Bülent ÇİFTÇİ'yi, Dernegimiz Genel Başkanı Erhan ÖZCAN ve Ş.Urfa Temsilcimiz Mehmet YILDIZ makamında ziyaret etti.\n\nDerneğimiz hk kendilerini bilgilendirdikten sonra \nDerneğimiz üyesi olan kıymetli öğretmenlerimizin, büro çalışanı memur ve sözleşmeli kardeşlerimizin sorunları ve talepleri hakkında istişarelerimiz gerçekleşti. Sn ÇİFTÇİ engelli personelden gelen sorunların ve gelen taleplerin çözülmesi için gayret gösterdiklerini ifade etti. Ekstra sorun, öneri ve talep durumunda tekrar görüşme dileğimiz sonrası ziyaretimizi sonlandırdık, Sn ÇİFTÇİ'ye misafirperverliği için teşekkür ediyoruz.",
        "date": "2026-12-08"
    },
    {
        "id": "slide-ann-1796639348724",
        "title": "3 ARALIK DÜNYA ENGELLİLER GÜNÜ KUTLAMA GÜNÜ DEĞİLDİR.",
        "category": "Kurumsal",
        "link": "haber-detay.html?id=ann-1796639348724",
        "image": "https://i.ibb.co/hxdPT38h/d8607d97119b.jpg",
        "content": "3 ARALIK DÜNYA ENGELLİLER GÜNÜ KUTLAMA GÜNÜ DEĞİLDİR.\n\n3 Aralık Dünya Engelliler Günü; kutlama, tebrik etme, yılda bir gün hatırlama ya da engelli bireyleri ziyaret edip onlara acıma günü değildir. Bu gün, toplumun aynaya bakma ve kendi vicdanıyla yüzleşme günüdür. Çünkü 3 Aralık’ın asıl anlamı, engelli bireylerin yaşadığı sorunlara dikkat çekmek, haklarını hatırlatmak ve kalıcı çözümler için sorumluluk almaktır.\n\nPeki, yılın geri kalan 364 gününde ne yaptınız?\n\nEngelli derneklerinin, spor kulüplerinin kapısını kaç kez çaldınız? Bir engelli bireyin hâlini, hatırını gerçekten merak ettiniz mi? Günlük yaşamda haklarına saygı gösterdiniz mi? Yoksa işinize geldiğinde onların hakkını görmezden mi geldiniz?\n\nEngelli bireylere ayrılmış otoparkları boş bıraktınız mı? Hayır! Aracınızı park edip birkaç dakikalığına da olsa onların yaşamını zorlaştırdınız. Engelli tuvaletlerini kullanmaktan kaçındınız mı? Çoğu zaman hayır; ihtiyacı olmayan insanlar bu alanları işgal etti. Hastanede, bankada ya da başka bir kurumda engelli bir vatandaşın öncelik hakkını tanıyıp sıranızı verdiniz mi? Engelli rampasının önüne aracınızı park ederek bir insanın yolunu kapattığınız olmadı mı?\n\nBunlar birkaç örnek. Kaldırımları işgal edenler, erişilebilir olmayan binalar, çalışmayan asansörler, toplu taşımadaki engeller ve hâlâ çözüm bekleyen sayısız sorun…\n\nŞimdi soruyorum: Siz hangi 3 Aralık’tan, hangi farkındalıktan söz ediyorsunuz?\n\nBir salonda birkaç konuşma, iki davul bir zurna, bir halay, birkaç çiçek, alkışlar ve fotoğraflar… Sonra herkes evine, hayat eski düzenine. Peki ya o fotoğrafların arkasında kalan gerçek hayat? Her gün mücadele etmek zorunda bırakılan insanlar, karşılanmayan ihtiyaçlar ve kâğıt üzerinde kalan haklar ne olacak?\n\nBelediyelerden kamu kurumlarına, işverenlerden komşularımıza kadar herkesin payına düşen bir sorumluluk var. Erişilebilir kaldırımlar yapmak, rampaları açık tutmak, toplu taşımayı herkes için kullanılabilir hâle getirmek, istihdamda fırsat eşitliği sağlamak ve engelli spor kulüplerini yalnızca özel günlerde değil, yıl boyunca desteklemek bir lütuf değildir. Bunlar, eşit yaşam hakkının gereğidir. Üstelik bu sorumluluk yalnızca yöneticilerin değil, hepimizin sorumluluğudur. Unutmayalım: erişilebilir bir şehir, herkes için daha yaşanabilir bir şehirdir. Bunu artık anlayalım.\n\nEngelli bireylerin ihtiyacı acınmak değil; eşit yurttaş olarak görülmek, haklarına saygı duyulması ve bağımsız yaşayabilecekleri koşulların sağlanmasıdır. Farkındalık, bir günlük törenle değil, 365 gün süren davranışlarla ölçülür.\n\n3 Aralık’ta güzel sözler söylemek kolay. Asıl mesele, 4,5,6,7 Aralık sabahı da aynı duyarlılığı gösterebilmektir. Bu nedenle bugün kutlama mesajlarından önce, samimi bir özeleştiriye ve somut adımlara ihtiyacımız var.\n\nBana 3 Aralık’ı kutlamaktan söz etmeyin; önce yıl boyunca ne yaptığımızı konuşalım. Çünkü farkındalık, alkışla değil, hakka saygıyla başlar.\n\nMehmet Veysi FIRAT",
        "date": "2026-12-07"
    },
    {
        "id": "slide-ann-1796586066112",
        "title": "KAMPIMIZA KATILAN VE KATILMAK İSTEYİPTE ARAMIZDA OLAMAYAN TÜM DOSTLARIMIZA GÖNÜLDEN TEŞEKKÜR EDİYORUZ.",
        "category": "Kurumsal",
        "link": "haber-detay.html?id=ann-1796586066112",
        "image": "https://i.ibb.co/SXM15f70/cdabb001e628.jpg",
        "content": "Kıymetli yol arkadaşlarımız,\n\nHatay Arsuz Uluçınar Kampı süresince göstermiş olduğunuz uyum, hoşgörü, anlayış ve gönül zenginliğiniz için her birinize ayrı ayrı teşekkür ediyoruz.\n\nGüler yüzünüz, samimiyetiniz, birlik ve beraberlik içerisindeki duruşunuz bizlere güç ve kuvvet verdi. Bu güzel birliktelik, gelecekte daha büyük hedeflere ulaşmak için çalışma azmimizi ve heyecanımızı daha da artırdı.\n\nİnşallah daha nice güzel organizasyonlarda, aynı gönül bağı ve dayanışma içerisinde yeniden bir araya gelmek dileğiyle…\n\nBu süreçte istemeden de olsa bir kusurumuz veya hatamız olduysa affınıza sığınıyoruz. Hepinizden hakkınızı helal etmenizi rica ediyoruz. Bizden yana da tüm haklarımız helal olsun.\n\nYolda olan ve yola çıkacak olan tüm dostlarımıza hayırlı yolculuklar diliyor, evlerine sağ salim ulaşanlara aileleriyle birlikte sağlık, huzur ve mutluluklar temenni ediyoruz.\n\nİYİ Kİ VARSINIZ, İYİ Kİ SİZLERİ TANIMIŞIZ!\n\nUnutmayalım ki bizleri bir araya getiren yalnızca bir kamp değil, gönüller arasında kurduğumuz güçlü bir köprüdür.\n\nSevgi, saygı ve gönül dolusu muhabbetlerimizle…\n\nGÖNÜL KÖPRÜSÜ ENGELLİ MEMUR VE İŞÇİ DERNEĞİ YÖNETİMİ A.\n\nGenel Başkan\nErhan ÖZCAN\n\nKampın tahsisi için Gençlik ve Spor Bakanlığımıza, degerli yol ve dava arkadaşımız Ayhan ŞAHİN'e, kamp Şefi Sn Emre beye, liderlere, yemekhane ve güvenlik çalışanlarınada gönülden TEŞEKKÜR edoyoruz. SAĞ OLUN VAR OLUN...",
        "date": "2026-12-06"
    },
    {
        "id": "slide-ann-1796569007705",
        "title": "ENGELSİZ YARINLAR FEDERASYONU'NUN AÇILIŞ TÖRENİNE KATILIM SAĞLADIK.",
        "category": "Kurumsal",
        "link": "haber-detay.html?id=ann-1796569007705",
        "image": "https://i.ibb.co/RrNGCd1/17010788613b.jpg",
        "content": "ENGELSİZ YARINLAR FEDERASYONU'NUN AÇILIŞ TÖRENİNE KATILIM SAĞLADIK.\n\nSn. Ökkeş Mendilli Başkanlığında, 5 derneğin bir araya gelmesiyle kurulan \"Engelsiz Yarınlar Federasyonu'nun\" Konya'da gerçekleştirilen açılış törenine katılım sağladık.\n\nEngelli bireylerin haklarının korunması, toplumsal hayata katılımlarının artırılması ve sivil toplum kuruluşları arasındaki dayanışmanın güçlendirilmesi adına atılan bu anlamlı adımı memnuniyetle karşılıyoruz.\n\nFederasyon Başkanı Sayın Ökkeş Mendilli'yi ve emeği geçen tüm derneklerimizi tebrik ediyor, Engelsiz Yarınlar Federasyonu'na çalışmalarında başarılar diliyoruz.\nBirlikte daha güçlü, engelsiz yarınlara…",
        "date": "2026-12-06"
    },
    {
        "id": "slide-politika-belgesi-engelli-haklari",
        "title": "Gönül Köprüsü'nden Engelli Hakları İçin Kapsamlı Politika Belgesi",
        "category": "Kurumsal",
        "content": "İstihdamdan emekliliğe, erişilebilirlikten siyasi temsile kadar sekiz temel başlıkta somut çözüm önerileri içeren kapsamlı politika belgemizi açıkladık.",
        "image": "cover-politika-belgesi-engelli-haklari.webp",
        "date": "2026-12-03",
        "link": "haber-politika-belgesi-engelli-haklari.html"
    },
    {
        "id": "slide-dunya-engelliler-gunu-euas-ziyaret",
        "title": "3 Aralık Dünya Engelliler Günü'nde EÜAŞ Genel Müdürü Sayın Zafer Benli'ye Ziyaret",
        "category": "Kurumsal",
        "content": "3 Aralık Dünya Engelliler Günü vesilesiyle EÜAŞ Genel Müdürü Sayın Zafer BENLİ'yi makamında ziyaret ettik.",
        "image": "cover-dunya-engelliler-gunu-euas-ziyaret.webp",
        "date": "2026-12-03",
        "link": "haber-dunya-engelliler-gunu-euas-ziyaret.html"
    },
    {
        "id": "slide-msb-148-surekli-isci-alimi",
        "title": "MİLLÎ SAVUNMA BAKANLIĞI 148 SÜREKLİ İŞÇİ ALACAK!",
        "category": "Eğitim & İstihdam",
        "content": "Millî Savunma Bakanlığı (MSB), 2026 yılı kapsamında 42 engelli meydancı ve 106 TMSY olmak üzere 148 sürekli işçi alımı gerçekleştirecek. Başvurular 23-27 Kasım 2026 tarihlerinde İŞKUR üzerinden yapılacak.",
        "image": "cover-msb-148-surekli-isci-alimi.webp",
        "date": "2026-11-25",
        "link": "haber-msb-148-surekli-isci-alimi.html"
    },
    {
        "id": "slide-engelli-emeklilik-hak-kayiplari",
        "title": "Engelli Emekliliğinde Hak Kayıpları! 2008 Öncesi Sigortalıların Hakları Korunmalıdır!",
        "category": "Kurumsal",
        "content": "Gönül Köprüsü Engelli Memur ve İşçi Derneği olarak, 2008 yılı öncesinde sigortalı olan engelli vatandaşlarımızın eski mevzuata göre kazanılmış haklarının korunmasını ve emeklilik sistemindeki mağduriyetlerin giderilmesini talep ediyoruz.",
        "image": "cover-engelli-emeklilik-hak-kayiplari.webp",
        "date": "2026-11-25",
        "link": "haber-engelli-emeklilik-hak-kayiplari.html"
    },
    {
        "id": "slide-ozel-bakim-merkezleri-yonetmelik",
        "title": "Engelli Bireyler ve Aileleri Dikkat! Yeni Özel Bakım Yönetmeliği Yürürlüğe Girdi!",
        "category": "Kurumsal",
        "content": "Engelli Bireylere Yönelik Özel Bakım Merkezleri Yönetmeliği Resmî Gazete'de yayımlanarak yürürlüğe girdi. Bakım hizmetleri, personel standartları ve denetim süreçleri yeniden düzenlendi.",
        "image": "cover-ozel-bakim-merkezleri-yonetmelik.webp",
        "date": "2026-11-24",
        "link": "haber-ozel-bakim-merkezleri-yonetmelik.html"
    },
    {
        "id": "slide-engelli-istihdam-kamu-yasal-oran",
        "title": "Kamu Kurumlarında Engelli Personel Çalıştırma Zorunluluğu: Yasal Oran %3!",
        "category": "Eğitim & İstihdam",
        "content": "657 sayılı Devlet Memurları Kanunu'nun 53. maddesi gereğince kamu kurum ve kuruluşları, dolu memur kadrolarının %3'ü oranında engelli personel istihdam etmek zorundadır.",
        "image": "cover-engelli-istihdam-kamu-yasal-oran.webp",
        "date": "2026-11-23",
        "link": "haber-engelli-istihdam-kamu-yasal-oran.html"
    },
    {
        "id": "slide-sivas-tasra-toplantisi",
        "title": "Gönül Köprüsü Taşra Teşkilat Toplantılarına Sivas'ta Start Verildi",
        "category": "Kurumsal",
        "content": "Gönül Köprüsü Derneği olarak, yereldeki teşkilatlanma çalışmalarımıza ve engelli hakları mücadelemize ivme kazandırmak amacıyla başlattığımız Taşra Teşkilat Toplantılarına Sivas'ta start verdik.",
        "image": "cover-sivas-tasra-toplantisi.webp",
        "date": "2026-07-04",
        "link": "haber-sivas-tasra-toplantisi.html"
    },
    {
        "id": "slide-1",
        "title": "Eti Maden İşletmeleri Genel Müdür Yardımcısı Sayın Hüseyin Uyan'a Ziyaret",
        "category": "Kurumsal",
        "content": "Dernek heyetimiz, Eti Maden İşletmeleri Genel Müdür Yardımcısı Sayın Hüseyin UYAN'ı makamında ziyaret ederek çalışmalar ve geleceğe yönelik projeler hakkında görüş alışverişinde bulundu.",
        "image": "cover-eti-maden.webp",
        "date": "2026-06-20",
        "link": "haber-eti-maden-ziyaret.html"
    },
    {
        "id": "slide-2",
        "title": "Ankara Sivil Topluma Rehberlik Çalıştayı'na Katılım",
        "category": "Kurumsal",
        "content": "T.C. İçişleri Bakanlığı Sivil Toplumla İlişkiler Genel Müdürlüğü tarafından düzenlenen çalıştaya derneğimizi temsilen Genel Başkanımız ve Genel Başkan Yardımcımız katılım sağlamıştır.",
        "image": "cover-sivil-toplum-calistayi.webp",
        "date": "2026-06-19",
        "link": "haber-sivil-toplum-calistayi.html"
    },
    {
        "id": "slide-3",
        "title": "Değerli Üyelerimize Teşekkür Belgeleri Takdim Edildi",
        "category": "Eğitim",
        "content": "EÜAŞ Mersin Taşucu Denizkent Eğitim Tesislerinde gerçekleştirilen Eğitim ve Değerlendirme Kampı son gününde katılımcılarımıza teşekkür belgeleri takdim edildi.",
        "image": "cover-kamp-tesekkur-belgesi.webp",
        "date": "2026-06-17",
        "link": "haber-kamp-tesekkur-belgesi.html"
    }
];

const DEFAULT_INSTAGRAM_POSTS = [
    {
        "id": "insta-1",
        "title": "Genel Başkanımızla Röportaj Videosu",
        "link": "https://www.instagram.com/reels/DaF2NcZqZkv/",
        "image": "cover-kamp-tanitim-videosu.webp",
        "username": "@koprusu.gonul"
    },
    {
        "id": "insta-2",
        "title": "Değerli Üyelerimize Teşekkür Belgeleri",
        "link": "https://www.instagram.com/koprusu.gonul/",
        "image": "cover-kamp-tesekkur-belgesi.webp",
        "username": "@koprusu.gonul"
    },
    {
        "id": "insta-3",
        "title": "Genişletilmiş İl Başkanları Toplantısı",
        "link": "https://www.instagram.com/koprusu.gonul/",
        "image": "cover-il-baskanlari-toplantisi.webp",
        "username": "@koprusu.gonul"
    }
];

// === VERITABANI FONKSIYONLARI BASLANGICI ===
const ADMIN_PW_RESET_VERSION = "reset-20261230-2";
const LIVE_CLOUD_API_ORIGIN = "https://www.gonulkoprusu.org.tr";
const REMOVED_TEST_IDS = new Set([
    "ann-engelliler-gunu-deneme",
    "ann-deneme-haber-4-aralik",
    "ann-deneme-haberi",
    "ann-3-aralik-dunya-engelliler-gunu",
    "slide-engelliler-gunu-deneme",
    "slide-3-aralik-dunya-engelliler-gunu",
    "slide-ann-engelliler-gunu-deneme",
    "slide-ann-deneme-haber-4-aralik",
    "slide-ann-deneme-haberi"
]);

function isMobileClient() {
    if (typeof navigator === "undefined") return false;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent || "");
}

function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
    if (typeof AbortController === "undefined") {
        return fetch(url, options);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
}

function safeSetStorage(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (err) {
        console.error(`LocalStorage yazma hatası (${key}):`, err);
        return false;
    }
}

function getLiveCloudApiUrl(action = "", cacheBust = false) {
    let base = LIVE_CLOUD_API_ORIGIN + "/api/cloud";
    if (typeof window !== "undefined" && window.location && window.location.hostname) {
        const host = window.location.hostname.toLowerCase();
        if (host === "gonulkoprusu.org.tr" || host.endsWith(".gonulkoprusu.org.tr") || host.endsWith(".vercel.app")) {
            base = "/api/cloud";
        }
    }
    const params = [];
    if (action) params.push("action=" + encodeURIComponent(action));
    if (cacheBust) params.push("_t=" + Date.now());
    return params.length > 0 ? base + "?" + params.join("&") : base;
}

function getActiveCloudDbUrl() {
    return LIVE_CLOUD_API_ORIGIN + "/api/cloud";
}

function mergeMembersWithDefaults(incomingList, baseList) {
    const deletedEmails = new Set(
        JSON.parse(localStorage.getItem("deleted_member_emails") || "[]").map(normalizeEmail)
    );
    const unsyncedMembers = JSON.parse(localStorage.getItem("unsynced_members") || "[]");
    const map = new Map();
    const statusPriority = { approved: 3, pending: 2, rejected: 1 };

    const addMember = (m) => {
        if (!m || !m.email) return;
        const key = normalizeEmail(m.email);
        if (!key || deletedEmails.has(key)) return;
        const existing = map.get(key);
        if (!existing) {
            map.set(key, { ...m, email: String(m.email).trim() });
        } else {
            const existingPrio = statusPriority[existing.status] || 0;
            const incomingPrio = statusPriority[m.status] || 0;
            const resolvedStatus = (m.status === "rejected" || existing.status === "rejected")
                ? "rejected"
                : (incomingPrio >= existingPrio ? (m.status || existing.status) : existing.status);
            const preservedPassword = (m.password !== undefined && m.password !== "")
                ? m.password
                : existing.password;
            const mergedObj = {
                ...existing,
                ...m,
                email: String(m.email).trim(),
                status: resolvedStatus,
                memberNo: m.memberNo || existing.memberNo || ""
            };
            if (preservedPassword !== undefined) {
                mergedObj.password = preservedPassword;
            }
            map.set(key, mergedObj);
        }
    };

    (Array.isArray(DEFAULT_MEMBERS) ? DEFAULT_MEMBERS : []).forEach(addMember);
    (Array.isArray(baseList) ? baseList : []).forEach(addMember);
    (Array.isArray(incomingList) ? incomingList : []).forEach(addMember);
    (Array.isArray(unsyncedMembers) ? unsyncedMembers : []).forEach(addMember);

    return Array.from(map.values());
}

function mergeCommentsWithDefaults(incomingList, baseList) {
    const deletedIds = new Set(JSON.parse(localStorage.getItem("deleted_comment_ids") || "[]"));
    const unsynced = JSON.parse(localStorage.getItem("unsynced_comments") || "[]");
    const map = new Map();

    const addComment = (c, isIncoming = false) => {
        if (!c || !c.id || deletedIds.has(c.id)) return;
        const existing = map.get(c.id);
        if (!existing) {
            map.set(c.id, { ...c });
        } else {
            let resolvedStatus = existing.status || "approved";
            if (isIncoming && c.moderatedByAdmin && c.status) {
                resolvedStatus = c.status;
            } else if (existing.moderatedByAdmin && existing.status) {
                resolvedStatus = existing.status;
            } else if (c.status === "approved" || existing.status === "approved") {
                resolvedStatus = "approved";
            } else {
                resolvedStatus = c.status || existing.status || "approved";
            }
            map.set(c.id, {
                ...existing,
                ...c,
                status: resolvedStatus,
                moderatedByAdmin: Boolean(c.moderatedByAdmin || existing.moderatedByAdmin)
            });
        }
    };

    (Array.isArray(DEFAULT_COMMENTS) ? DEFAULT_COMMENTS : []).forEach((c) => addComment(c, false));
    (Array.isArray(baseList) ? baseList : []).forEach((c) => addComment(c, false));
    (Array.isArray(incomingList) ? incomingList : []).forEach((c) => addComment(c, true));
    (Array.isArray(unsynced) ? unsynced : []).forEach((c) => addComment(c, false));

    return Array.from(map.values());
}

function mergeSuggestionsWithDefaults(incomingList, baseList) {
    const map = new Map();
    const addSug = (s) => {
        if (!s || !s.id) return;
        map.set(s.id, { ...(map.get(s.id) || {}), ...s });
    };
    (Array.isArray(DEFAULT_SUGGESTIONS) ? DEFAULT_SUGGESTIONS : []).forEach(addSug);
    (Array.isArray(baseList) ? baseList : []).forEach(addSug);
    (Array.isArray(incomingList) ? incomingList : []).forEach(addSug);
    return Array.from(map.values());
}

// Varsayılan haberlerin görsellerini, ek görsellerini ve bağlantılarını koruyan birleştirici
function mergeAnnouncementsWithDefaults(incomingList) {
    const deletedIds = new Set(JSON.parse(localStorage.getItem("deleted_announcement_ids") || "[]"));
    if (!Array.isArray(incomingList) || incomingList.length === 0) {
        if (deletedIds.size > 0) {
            return DEFAULT_ANNOUNCEMENTS.filter(d => !deletedIds.has(d.id));
        }
        return DEFAULT_ANNOUNCEMENTS;
    }
    const merged = incomingList
        .filter(item => item && !REMOVED_TEST_IDS.has(item.id) && !deletedIds.has(item.id))
        .map(item => {
            const def = DEFAULT_ANNOUNCEMENTS.find(d => d.id === item.id || (!item.id && d.title === item.title));
            if (def) {
                return {
                    ...def,
                    ...item,
                    image: item.image !== undefined ? item.image : def.image,
                    image1: item.image1 !== undefined ? item.image1 : def.image1,
                    image2: item.image2 !== undefined ? item.image2 : def.image2,
                    image3: item.image3 !== undefined ? item.image3 : def.image3,
                    image4: item.image4 !== undefined ? item.image4 : def.image4,
                    image5: item.image5 !== undefined ? item.image5 : def.image5,
                    image6: item.image6 !== undefined ? item.image6 : def.image6,
                    image7: item.image7 !== undefined ? item.image7 : def.image7,
                    link: item.link !== undefined ? item.link : def.link
                };
            }
            return item;
        });
    DEFAULT_ANNOUNCEMENTS.forEach(def => {
        if (deletedIds.has(def.id)) return;
        const exists = merged.some(m => m.id === def.id || m.title === def.title);
        if (!exists) {
            merged.push(def);
        }
    });
    merged.sort((a, b) => {
        const dateCmp = (b.date || "").localeCompare(a.date || "");
        if (dateCmp !== 0) return dateCmp;
        const idxA = DEFAULT_ANNOUNCEMENTS.findIndex(d => d.id === a.id);
        const idxB = DEFAULT_ANNOUNCEMENTS.findIndex(d => d.id === b.id);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA === -1 && idxB !== -1) return -1;
        if (idxA !== -1 && idxB === -1) return 1;
        return 0;
    });
    return merged;
}

function mergeSlidesWithDefaults(incomingSlides) {
    const deletedSlideIds = new Set(JSON.parse(localStorage.getItem("deleted_slide_ids") || "[]"));
    if (!Array.isArray(incomingSlides) || incomingSlides.length === 0) {
        if (deletedSlideIds.size > 0) {
            return DEFAULT_SLIDES.filter(d => !deletedSlideIds.has(d.id));
        }
        return DEFAULT_SLIDES;
    }
    const merged = incomingSlides
        .filter(item => item && !REMOVED_TEST_IDS.has(item.id) && !deletedSlideIds.has(item.id))
        .map(item => {
            const def = DEFAULT_SLIDES.find(d => d.id === item.id || (!item.id && d.title === item.title));
            if (def) {
                return {
                    ...def,
                    ...item,
                    image: item.image !== undefined ? item.image : def.image,
                    link: item.link !== undefined ? item.link : def.link
                };
            }
            return item;
        });
    DEFAULT_SLIDES.forEach(def => {
        if (deletedSlideIds.has(def.id)) return;
        const exists = merged.some(m => m.id === def.id || m.title === def.title);
        if (!exists) {
            merged.push(def);
        }
    });
    merged.sort((a, b) => {
        const dateCmp = (b.date || "").localeCompare(a.date || "");
        if (dateCmp !== 0) return dateCmp;
        const idxA = DEFAULT_SLIDES.findIndex(d => d.id === a.id);
        const idxB = DEFAULT_SLIDES.findIndex(d => d.id === b.id);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA === -1 && idxB !== -1) return -1;
        if (idxA !== -1 && idxB === -1) return 1;
        return 0;
    });
    return merged;
}

// LocalStorage başlatma fonksiyonu
function initializeDatabase() {
    localStorage.removeItem("active_cloud_db_url");

    if (localStorage.getItem("admin_pw_reset_ver") !== ADMIN_PW_RESET_VERSION) {
        try { localStorage.removeItem("admin_password"); } catch (_) {}
        safeSetStorage("admin_password", DEFAULT_ADMIN_PASSWORD);
        safeSetStorage("admin_pw_reset_ver", ADMIN_PW_RESET_VERSION);
    }
    const storedVersion = localStorage.getItem("dernek_db_version");
    const isDirty = localStorage.getItem("db_dirty") === "true";

    if (!localStorage.getItem("dernek_initialized_cloud")) {
        if (!localStorage.getItem("members")) safeSetStorage("members", JSON.stringify(DEFAULT_MEMBERS));
        if (!localStorage.getItem("announcements")) safeSetStorage("announcements", JSON.stringify(DEFAULT_ANNOUNCEMENTS));
        if (!localStorage.getItem("comments")) safeSetStorage("comments", JSON.stringify(DEFAULT_COMMENTS));
        if (!localStorage.getItem("suggestions")) safeSetStorage("suggestions", JSON.stringify(DEFAULT_SUGGESTIONS));
        if (!localStorage.getItem("slider_items")) safeSetStorage("slider_items", JSON.stringify(DEFAULT_SLIDES));
        if (!localStorage.getItem("instagram_posts")) safeSetStorage("instagram_posts", JSON.stringify(DEFAULT_INSTAGRAM_POSTS));
        if (!localStorage.getItem("projects")) safeSetStorage("projects", JSON.stringify(DEFAULT_PROJECTS));
        if (!localStorage.getItem("admin_password")) safeSetStorage("admin_password", DEFAULT_ADMIN_PASSWORD);
        safeSetStorage("dernek_initialized_cloud", "true");
        safeSetStorage("dernek_db_version", DB_VERSION);
    } else if (storedVersion !== DB_VERSION && !isDirty) {
        const localAnns = JSON.parse(localStorage.getItem("announcements") || "[]");
        const updatedLocalMap = new Map(
            localAnns.filter(a => a && a.updatedViaAdmin && a.id).map(a => [a.id, a])
        );
        const baseAnns = DEFAULT_ANNOUNCEMENTS.map(d => updatedLocalMap.get(d.id) || d);
        const customLocalAnns = localAnns.filter(a => a && !DEFAULT_ANNOUNCEMENTS.some(d => d.id === a.id));
        safeSetStorage("announcements", JSON.stringify(mergeAnnouncementsWithDefaults([...baseAnns, ...customLocalAnns])));

        const localSlides = JSON.parse(localStorage.getItem("slider_items") || "[]");
        const customLocalSlides = localSlides.filter(s => s && !DEFAULT_SLIDES.some(d => d.id === s.id));
        safeSetStorage("slider_items", JSON.stringify(mergeSlidesWithDefaults([...DEFAULT_SLIDES, ...customLocalSlides])));

        const localMembers = JSON.parse(localStorage.getItem("members") || "[]");
        safeSetStorage("members", JSON.stringify(mergeMembersWithDefaults(DEFAULT_MEMBERS, localMembers)));

        const localComments = JSON.parse(localStorage.getItem("comments") || "[]");
        safeSetStorage("comments", JSON.stringify(mergeCommentsWithDefaults(DEFAULT_COMMENTS, localComments)));

        const localSuggestions = JSON.parse(localStorage.getItem("suggestions") || "[]");
        safeSetStorage("suggestions", JSON.stringify(mergeSuggestionsWithDefaults(DEFAULT_SUGGESTIONS, localSuggestions)));

        safeSetStorage("instagram_posts", JSON.stringify(DEFAULT_INSTAGRAM_POSTS));
        safeSetStorage("projects", JSON.stringify(DEFAULT_PROJECTS));
        safeSetStorage("dernek_db_version", DB_VERSION);
    } else {
        const currentAnns = JSON.parse(localStorage.getItem("announcements") || "[]");
        safeSetStorage("announcements", JSON.stringify(mergeAnnouncementsWithDefaults(currentAnns)));
        const currentSlides = JSON.parse(localStorage.getItem("slider_items") || "[]");
        safeSetStorage("slider_items", JSON.stringify(mergeSlidesWithDefaults(currentSlides)));
        const currentMembers = JSON.parse(localStorage.getItem("members") || "[]");
        safeSetStorage("members", JSON.stringify(mergeMembersWithDefaults([], currentMembers)));
        const currentComments = JSON.parse(localStorage.getItem("comments") || "[]");
        safeSetStorage("comments", JSON.stringify(mergeCommentsWithDefaults([], currentComments)));
    }
}

async function reconcileOwnRecordsWithCloud(cloudData) {
    if (typeof window !== "undefined" && window.__reconcilingOwnRecords) return;
    if (!cloudData || typeof cloudData !== "object") return;
    if (typeof window !== "undefined") window.__reconcilingOwnRecords = true;
    try {
        const delEmails = new Set((cloudData.deleted_member_emails || []).map(normalizeEmail));
        const cloudEmails = new Set((cloudData.members || []).map(m => m && normalizeEmail(m.email)).filter(Boolean));
        const ownMemberRaw = localStorage.getItem("own_member_record");
        if (ownMemberRaw) {
            try {
                const ownMember = JSON.parse(ownMemberRaw);
                const ownEmail = ownMember && normalizeEmail(ownMember.email);
                if (ownEmail && !delEmails.has(ownEmail) && !cloudEmails.has(ownEmail)) {
                    await fetchWithTimeout(getLiveCloudApiUrl("signup"), {
                        method: "POST",
                        keepalive: true,
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ ...ownMember, isReconcile: true })
                    }, 5000);
                }
            } catch (_) {}
        }

        const delComments = new Set(cloudData.deleted_comment_ids || []);
        const cloudCommentIds = new Set((cloudData.comments || []).map(c => c && c.id).filter(Boolean));
        const ownComments = JSON.parse(localStorage.getItem("own_posted_comments") || "[]");
        if (Array.isArray(ownComments) && ownComments.length > 0) {
            for (const c of ownComments) {
                if (c && c.id && !delComments.has(c.id) && !cloudCommentIds.has(c.id)) {
                    await fetchWithTimeout(getLiveCloudApiUrl("add_comment"), {
                        method: "POST",
                        keepalive: true,
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(c)
                    }, 5000);
                }
            }
        }
    } catch (_) {
    } finally {
        if (typeof window !== "undefined") window.__reconcilingOwnRecords = false;
    }
}

async function fetchCloudDbJson() {
    const apiUrl = getLiveCloudApiUrl("", true);
    try {
        const res = await fetchWithTimeout(apiUrl, {
            method: "GET",
            cache: "no-store",
            headers: { "Accept": "application/json" }
        }, 5500);
        if (res.ok) {
            const data = await res.json();
            if (data && typeof data === "object" && data.success !== false) {
                reconcileOwnRecordsWithCloud(data).catch(() => {});
                return { url: getLiveCloudApiUrl(), data };
            }
        }
    } catch (_) {}
    return null;
}

function stripLargeBase64ForCloud(payload) {
    if (!payload || typeof payload !== "object") return payload;
    const cloneList = (arr) => Array.isArray(arr) ? arr.map(item => {
        if (!item || typeof item !== "object") return item;
        const copy = { ...item };
        if (typeof copy.image === "string" && copy.image.length > 2000 && copy.image.startsWith("data:")) {
            delete copy.image;
        }
        for (let i = 1; i <= 7; i++) {
            const k = `image${i}`;
            if (typeof copy[k] === "string" && copy[k].length > 2000 && copy[k].startsWith("data:")) {
                delete copy[k];
            }
        }
        return copy;
    }) : [];

    return {
        ...payload,
        announcements: cloneList(payload.announcements),
        slider_items: cloneList(payload.slider_items),
        instagram_posts: cloneList(payload.instagram_posts),
        projects: cloneList(payload.projects)
    };
}

async function putCloudDbJson(payload) {
    try {
        const lightPayload = stripLargeBase64ForCloud(payload);
        const res = await fetchWithTimeout(getLiveCloudApiUrl("save_admin"), {
            method: "POST",
            cache: "no-store",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(lightPayload)
        }, 7000);
        if (res.ok) {
            const data = await res.json();
            return Boolean(data && data.success !== false);
        }
    } catch (_) {}
    return false;
}

async function tryPhpApiRequest(action, method = "GET", bodyObj = null, timeoutMs = 3000) {
    if (typeof window !== "undefined" && window.__phpApiUnavailable) return null;
    if (typeof window === "undefined" || !window.location.protocol.startsWith("http")) return null;
    const host = (window.location.hostname || "").toLowerCase();
    if (
        host === "gonulkoprusu.org.tr" ||
        host.endsWith(".gonulkoprusu.org.tr") ||
        host.endsWith(".vercel.app") ||
        window.location.host === "localhost:3000" ||
        window.location.host === "127.0.0.1:3000"
    ) {
        window.__phpApiUnavailable = true;
        return null;
    }
    const isSubdir = window.location.pathname.includes("/member/") || window.location.pathname.includes("/admin/");
    const phpUrl = (isSubdir ? "../" : "") + "api.php?action=" + encodeURIComponent(action);
    try {
        const opts = { method, cache: "no-store" };
        if (bodyObj !== null) {
            opts.headers = { "Content-Type": "application/json" };
            opts.body = JSON.stringify(bodyObj);
        }
        const res = await fetchWithTimeout(phpUrl, opts, timeoutMs);
        const ct = (res.headers.get("content-type") || "").toLowerCase();
        if (ct.includes("httpd-php") || ct.includes("text/plain") || ct.includes("octet-stream") || res.status === 404 || res.status === 405) {
            window.__phpApiUnavailable = true;
            return null;
        }
        if (res.ok && ct.includes("application/json")) {
            return await res.json();
        }
    } catch (_) {}
    return null;
}

async function flushUnsyncedItems() {
    const unsyncedMembers = JSON.parse(localStorage.getItem("unsynced_members") || "[]");
    if (Array.isArray(unsyncedMembers) && unsyncedMembers.length > 0) {
        for (const mem of unsyncedMembers) {
            await registerMemberOnServer(mem, true);
        }
    }
    const unsyncedComments = JSON.parse(localStorage.getItem("unsynced_comments") || "[]");
    if (Array.isArray(unsyncedComments) && unsyncedComments.length > 0) {
        for (const comm of unsyncedComments) {
            await addCommentToServer(comm, true);
        }
    }
}

// Sunucudan (Canlı Bulut API veya Yerel Veritabanından) veri senkronizasyonu
async function syncDataFromServer(forcePull = false) {
    try {
        await flushUnsyncedItems().catch(() => {});

        if (!forcePull && localStorage.getItem("db_dirty") === "true") {
            const success = await uploadDataToCloud();
            if (success) {
                localStorage.removeItem("db_dirty");
            }
            return;
        }

        const cloudResult = await fetchCloudDbJson();
        if (cloudResult && cloudResult.data) {
            const isLocalNodeOrigin = typeof window !== "undefined" && (window.location.host === "localhost:3000" || window.location.host === "127.0.0.1:3000");
            if (isLocalNodeOrigin) {
                saveLocalData({
                    members: cloudResult.data.members,
                    comments: cloudResult.data.comments,
                    suggestions: cloudResult.data.suggestions,
                    deleted_comment_ids: cloudResult.data.deleted_comment_ids,
                    deleted_member_emails: cloudResult.data.deleted_member_emails
                }, true);
            } else {
                saveLocalData(cloudResult.data, true);
            }
            triggerContentUpdate();
            return;
        }

        const phpData = await tryPhpApiRequest("get_data", "GET", null, 3000);
        if (phpData && (phpData.members || phpData.announcements)) {
            saveLocalData(phpData, true);
            triggerContentUpdate();
        }
    } catch (_) {
        console.log("Statik / yerel veri katmanı kullanılıyor.");
    }
}

function saveLocalData(data, mergeUserLists = false) {
    if (!data) return;
    if (Array.isArray(data.deleted_announcement_ids)) {
        const localDel = JSON.parse(localStorage.getItem("deleted_announcement_ids") || "[]");
        safeSetStorage("deleted_announcement_ids", JSON.stringify([...new Set([...localDel, ...data.deleted_announcement_ids])]));
    }
    if (Array.isArray(data.deleted_slide_ids)) {
        const localDelSlides = JSON.parse(localStorage.getItem("deleted_slide_ids") || "[]");
        safeSetStorage("deleted_slide_ids", JSON.stringify([...new Set([...localDelSlides, ...data.deleted_slide_ids])]));
    }
    if (Array.isArray(data.deleted_comment_ids)) {
        const localDelComments = JSON.parse(localStorage.getItem("deleted_comment_ids") || "[]");
        safeSetStorage("deleted_comment_ids", JSON.stringify([...new Set([...localDelComments, ...data.deleted_comment_ids])]));
    }
    if (Array.isArray(data.deleted_member_emails)) {
        const localDelMembers = JSON.parse(localStorage.getItem("deleted_member_emails") || "[]");
        safeSetStorage("deleted_member_emails", JSON.stringify([...new Set([...localDelMembers, ...data.deleted_member_emails.map(normalizeEmail)])]));
    }
    if (data.members) {
        const baseMembers = mergeUserLists ? JSON.parse(localStorage.getItem("members") || "[]") : [];
        safeSetStorage("members", JSON.stringify(mergeMembersWithDefaults(data.members, baseMembers)));
    }
    if (Array.isArray(data.announcements) && data.announcements.length > 0) {
        safeSetStorage("announcements", JSON.stringify(mergeAnnouncementsWithDefaults(data.announcements)));
    }
    if (data.comments) {
        const baseComments = mergeUserLists ? JSON.parse(localStorage.getItem("comments") || "[]") : [];
        safeSetStorage("comments", JSON.stringify(mergeCommentsWithDefaults(data.comments, baseComments)));
    }
    if (data.suggestions) {
        const baseSuggestions = mergeUserLists ? JSON.parse(localStorage.getItem("suggestions") || "[]") : [];
        safeSetStorage("suggestions", JSON.stringify(mergeSuggestionsWithDefaults(data.suggestions, baseSuggestions)));
    }
    if (Array.isArray(data.slider_items) && data.slider_items.length > 0) {
        safeSetStorage("slider_items", JSON.stringify(mergeSlidesWithDefaults(data.slider_items)));
    }
    if (Array.isArray(data.instagram_posts) && data.instagram_posts.length > 0) {
        safeSetStorage("instagram_posts", JSON.stringify(data.instagram_posts));
    }
    if (Array.isArray(data.projects) && data.projects.length > 0) {
        safeSetStorage("projects", JSON.stringify(data.projects));
    }
    if (data.admin_password && data.admin_pw_reset_ver === ADMIN_PW_RESET_VERSION) {
        safeSetStorage("admin_password", data.admin_password);
    }
}

function triggerContentUpdate() {
    window.dispatchEvent(new CustomEvent('cloudDataSynced'));
}

function getFullLocalDatabaseSnapshot() {
    return {
        members: JSON.parse(localStorage.getItem("members") || JSON.stringify(DEFAULT_MEMBERS)),
        announcements: JSON.parse(localStorage.getItem("announcements") || JSON.stringify(DEFAULT_ANNOUNCEMENTS)),
        comments: JSON.parse(localStorage.getItem("comments") || JSON.stringify(DEFAULT_COMMENTS)),
        suggestions: JSON.parse(localStorage.getItem("suggestions") || JSON.stringify(DEFAULT_SUGGESTIONS)),
        slider_items: JSON.parse(localStorage.getItem("slider_items") || JSON.stringify(DEFAULT_SLIDES)),
        instagram_posts: JSON.parse(localStorage.getItem("instagram_posts") || JSON.stringify(DEFAULT_INSTAGRAM_POSTS)),
        projects: JSON.parse(localStorage.getItem("projects") || JSON.stringify(DEFAULT_PROJECTS)),
        deleted_announcement_ids: JSON.parse(localStorage.getItem("deleted_announcement_ids") || "[]"),
        deleted_slide_ids: JSON.parse(localStorage.getItem("deleted_slide_ids") || "[]"),
        deleted_comment_ids: JSON.parse(localStorage.getItem("deleted_comment_ids") || "[]"),
        deleted_member_emails: JSON.parse(localStorage.getItem("deleted_member_emails") || "[]"),
        cloud_db_url: getActiveCloudDbUrl(),
        admin_password: localStorage.getItem("admin_password") || DEFAULT_ADMIN_PASSWORD,
        admin_pw_reset_ver: ADMIN_PW_RESET_VERSION
    };
}

// Üyelerin telefondan veya webden yaptığı yorumları atomik olarak canlı bulut API'sine ekler
async function addCommentToServer(newComment, isRetry = false) {
    if (!newComment || !newComment.id) return false;

    const localComments = JSON.parse(localStorage.getItem("comments") || "[]");
    if (!localComments.some(c => c && c.id === newComment.id)) {
        localComments.push(newComment);
        safeSetStorage("comments", JSON.stringify(localComments));
    }

    if (!isRetry) {
        const ownComments = JSON.parse(localStorage.getItem("own_posted_comments") || "[]");
        if (!ownComments.some(c => c && c.id === newComment.id)) {
            ownComments.push(newComment);
            safeSetStorage("own_posted_comments", JSON.stringify(ownComments.slice(-25)));
        }
        const unsynced = JSON.parse(localStorage.getItem("unsynced_comments") || "[]");
        if (!unsynced.some(c => c && c.id === newComment.id)) {
            unsynced.push(newComment);
            safeSetStorage("unsynced_comments", JSON.stringify(unsynced));
        }
    }

    const markSynced = () => {
        const unsynced = JSON.parse(localStorage.getItem("unsynced_comments") || "[]");
        const remaining = unsynced.filter(c => c && c.id !== newComment.id);
        safeSetStorage("unsynced_comments", JSON.stringify(remaining));
    };

    const isSubdir = typeof window !== "undefined" && (window.location.pathname.includes("/member/") || window.location.pathname.includes("/admin/"));
    const isLocalNodeOrigin = typeof window !== "undefined" && (window.location.host === "localhost:3000" || window.location.host === "127.0.0.1:3000");

    if (isLocalNodeOrigin && window.location.protocol.startsWith("http")) {
        fetchWithTimeout((isSubdir ? "../" : "") + "api/add-comment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newComment)
        }, 4000).catch(() => {});
    }

    try {
        const cloudRes = await fetchWithTimeout(getLiveCloudApiUrl("add_comment"), {
            method: "POST",
            keepalive: true,
            cache: "no-store",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(newComment)
        }, 6000);
        if (cloudRes.ok) {
            const resData = await cloudRes.json();
            if (resData && resData.success) {
                markSynced();
                return true;
            }
        }
    } catch (err) {
        console.warn("Yorum canlı API'ye gönderilemedi, yerel kuyrukta saklandı:", err);
    }

    const phpRes = await tryPhpApiRequest("add_comment", "POST", newComment, 3000);
    if (phpRes && phpRes.success) {
        markSynced();
        return true;
    }

    return false;
}

// Yeni üye kaydını atomik olarak canlı bulut API'sine ekler
async function registerMemberOnServer(newMember, isRetry = false) {
    if (!newMember || !newMember.email) return false;

    const normEmail = normalizeEmail(newMember.email);
    const localMembers = JSON.parse(localStorage.getItem("members") || "[]");
    if (!localMembers.some(m => m && normalizeEmail(m.email) === normEmail)) {
        localMembers.push(newMember);
        safeSetStorage("members", JSON.stringify(localMembers));
    }

    if (!isRetry) {
        safeSetStorage("own_member_record", JSON.stringify(newMember));
        const unsynced = JSON.parse(localStorage.getItem("unsynced_members") || "[]");
        if (!unsynced.some(m => m && normalizeEmail(m.email) === normEmail)) {
            unsynced.push(newMember);
            safeSetStorage("unsynced_members", JSON.stringify(unsynced));
        }
    }

    const markMemberSynced = () => {
        const unsynced = JSON.parse(localStorage.getItem("unsynced_members") || "[]");
        const remaining = unsynced.filter(m => m && normalizeEmail(m.email) !== normEmail);
        safeSetStorage("unsynced_members", JSON.stringify(remaining));
    };

    const isSubdir = typeof window !== "undefined" && (window.location.pathname.includes("/member/") || window.location.pathname.includes("/admin/"));
    const isLocalNodeOrigin = typeof window !== "undefined" && (window.location.host === "localhost:3000" || window.location.host === "127.0.0.1:3000");

    if (isLocalNodeOrigin && window.location.protocol.startsWith("http")) {
        fetchWithTimeout((isSubdir ? "../" : "") + "api/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newMember)
        }, 4000).catch(() => {});
    }

    try {
        const cloudRes = await fetchWithTimeout(getLiveCloudApiUrl("signup"), {
            method: "POST",
            keepalive: true,
            cache: "no-store",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(newMember)
        }, 6000);
        if (cloudRes.ok) {
            const resData = await cloudRes.json();
            if (resData && resData.duplicate) {
                markMemberSynced();
                localStorage.removeItem("own_member_record");
                return { ok: false, duplicate: true, message: resData.message };
            }
            if (resData && resData.success) {
                markMemberSynced();
                return { ok: true, member: resData.member || newMember };
            }
        }
    } catch (err) {
        console.warn("Üye kaydı canlı API'ye gönderilemedi, yerel kuyrukta saklandı:", err);
    }

    const phpRes = await tryPhpApiRequest("signup", "POST", newMember, 3000);
    if (phpRes && phpRes.success) {
        markMemberSynced();
        return { ok: true, member: newMember };
    }

    return false;
}

// Talep/öneri mesajını atomik olarak canlı bulut API'sine ekler
async function addSuggestionToServer(newSuggestion) {
    if (!newSuggestion || !newSuggestion.id) return false;
    const isSubdir = typeof window !== "undefined" && (window.location.pathname.includes("/member/") || window.location.pathname.includes("/admin/"));
    const isLocalNodeOrigin = typeof window !== "undefined" && (window.location.host === "localhost:3000" || window.location.host === "127.0.0.1:3000");

    if (isLocalNodeOrigin && window.location.protocol.startsWith("http")) {
        fetchWithTimeout((isSubdir ? "../" : "") + "api/add-suggestion", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newSuggestion)
        }, 4000).catch(() => {});
    }

    try {
        const cloudRes = await fetchWithTimeout(getLiveCloudApiUrl("add_suggestion"), {
            method: "POST",
            keepalive: true,
            cache: "no-store",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(newSuggestion)
        }, 6000);
        if (cloudRes.ok) {
            const resData = await cloudRes.json();
            if (resData && resData.success) return true;
        }
    } catch (_) {}

    const phpRes = await tryPhpApiRequest("add_suggestion", "POST", newSuggestion, 3000);
    return Boolean(phpRes && phpRes.success);
}

// Yerel hafızadaki güncel verileri Canlı Bulut ve Yerel Git Sunucusuna yükleme fonksiyonu
async function uploadDataToCloud() {
    const snapshot = getFullLocalDatabaseSnapshot();
    let cloudSaved = false;
    try {
        cloudSaved = await putCloudDbJson(snapshot);
    } catch (_) {}

    try {
        const isSubdir = window.location.pathname.includes("/member/") || window.location.pathname.includes("/admin/");
        const isLocalNodeOrigin = window.location.host === "localhost:3000" || window.location.host === "127.0.0.1:3000";

        const nodeSaveCandidates = [];
        if (isLocalNodeOrigin && window.location.protocol.startsWith("http")) {
            nodeSaveCandidates.push((isSubdir ? "../" : "") + "api/save");
        } else if (!isMobileClient() && window.location.protocol === "http:") {
            nodeSaveCandidates.push("http://localhost:3000/api/save");
        }

        for (const nodeApiUrl of nodeSaveCandidates) {
            try {
                const res = await fetchWithTimeout(nodeApiUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(snapshot)
                }, 15000);
                const ct = res.headers.get("content-type") || "";
                if (res.ok && ct.includes("application/json")) {
                    const resData = await res.json();
                    if (resData && resData.success) {
                        if (resData.savedData && isLocalNodeOrigin) {
                            saveLocalData(resData.savedData, true);
                        }
                        if (resData.version) {
                            safeSetStorage("dernek_db_version", String(resData.version));
                        }
                        return { ok: true, mode: "git", gitPush: !!resData.gitPush, gitError: resData.gitError || "" };
                    }
                }
            } catch (_) {}
        }

        const phpSaveRes = await tryPhpApiRequest("save_admin", "POST", snapshot, 5000);
        if (phpSaveRes && phpSaveRes.success) {
            if (phpSaveRes.savedData) {
                saveLocalData(phpSaveRes.savedData, true);
            }
            return { ok: true, mode: "php" };
        }

        if (cloudSaved || await putCloudDbJson(snapshot)) {
            return true;
        }
        throw new Error("Cloud DB save failed");
    } catch (e) {
        console.warn("Uzak sunucuya erişilemedi, değişiklikler yerel depoda korundu:", e.message);
        return cloudSaved;
    }
}

// Oturum Yönetimi (Mobil uygulama içi tarayıcılar ve Safari için çok katmanlı saklama)
function setCurrentUserSession(sessionObj) {
    if (!sessionObj || !sessionObj.email) return null;
    const normalizedRole = sessionObj.role
        ? String(sessionObj.role).toLowerCase()
        : (normalizeEmail(sessionObj.email) === "admin@dernek.org.tr" ? "admin" : "member");
    const cleanSession = {
        email: String(sessionObj.email).trim(),
        role: normalizedRole,
        fullName: sessionObj.fullName || "Üye",
        memberNo: sessionObj.memberNo || ""
    };
    const serialized = JSON.stringify(cleanSession);
    safeSetStorage("dernek_session", serialized);
    try {
        if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem("dernek_session", serialized);
        }
    } catch (_) {}
    if (typeof window !== "undefined") {
        window.__dernekMemorySession = cleanSession;
    }
    return cleanSession;
}

function clearCurrentUserSession() {
    try { localStorage.removeItem("dernek_session"); } catch (_) {}
    try {
        if (typeof sessionStorage !== "undefined") {
            sessionStorage.removeItem("dernek_session");
        }
    } catch (_) {}
    if (typeof window !== "undefined") {
        window.__dernekMemorySession = null;
    }
}

function getCurrentUser() {
    let raw = null;
    try { raw = localStorage.getItem("dernek_session"); } catch (_) {}
    if (!raw) {
        try {
            if (typeof sessionStorage !== "undefined") {
                raw = sessionStorage.getItem("dernek_session");
            }
        } catch (_) {}
    }
    if (!raw) {
        if (typeof window !== "undefined" && window.__dernekMemorySession) {
            return window.__dernekMemorySession;
        }
        return null;
    }
    try {
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.email) return null;
        if (!parsed.role) {
            parsed.role = normalizeEmail(parsed.email) === "admin@dernek.org.tr" ? "admin" : "member";
        } else {
            parsed.role = String(parsed.role).toLowerCase();
        }
        return parsed;
    } catch (_) {
        return null;
    }
}

// Giriş Sistemi (Telefondan üye olan kullanıcı bilgisayardan da anında giriş yapabilir)
async function login(email, password) {
    const normalizedInputEmail = normalizeEmail(email);
    const adminPass = localStorage.getItem("admin_password") || DEFAULT_ADMIN_PASSWORD;
    if (localStorage.getItem("admin_pw_reset_ver") !== ADMIN_PW_RESET_VERSION) {
        try { localStorage.removeItem("admin_password"); } catch (_) {}
        safeSetStorage("admin_password", DEFAULT_ADMIN_PASSWORD);
        safeSetStorage("admin_pw_reset_ver", ADMIN_PW_RESET_VERSION);
    }
    const adminCheckEmail = normalizedInputEmail.replace(/i\u0307/g, "i").replace(/ı/g, "i");
    const adminPassAfterReset = localStorage.getItem("admin_password") || DEFAULT_ADMIN_PASSWORD;
    if (adminCheckEmail === "admin@dernek.org.tr" && (password === adminPassAfterReset || String(password || "").trim() === adminPassAfterReset)) {
        const session = setCurrentUserSession({
            email: "admin@dernek.org.tr",
            role: "admin",
            fullName: "Sistem Yöneticisi"
        });
        return { success: true, role: "admin", user: session };
    }

    // 1. Canlı Bulut API üzerinden doğrula (şifreler herkese açık GET yanıtında gizli tutulduğu için sunucuda doğrulanır)
    try {
        const cloudLoginRes = await fetchWithTimeout(getLiveCloudApiUrl("login"), {
            method: "POST",
            cache: "no-store",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ email: normalizedInputEmail, password })
        }, 5000);
        if (cloudLoginRes.ok) {
            const cloudAuth = await cloudLoginRes.json();
            if (cloudAuth && cloudAuth.success && cloudAuth.user) {
                const session = setCurrentUserSession(cloudAuth.user);
                return { success: true, role: session.role, user: session };
            }
            if (cloudAuth && (cloudAuth.invalidCredentials || (!cloudAuth.notFound && cloudAuth.message))) {
                return { success: false, message: cloudAuth.message || "E-posta adresi veya şifre hatalı." };
            }
        }
    } catch (_) {}

    // 2. PHP API varsa dene
    const phpData = await tryPhpApiRequest("login", "POST", { email: normalizedInputEmail, password }, 2500);
    if (phpData && phpData.success && phpData.user) {
        const session = setCurrentUserSession(phpData.user);
        return { ...phpData, user: session, role: session.role };
    }

    // 3. Yerel önbellek / varsayılan üyeler üzerinden doğrula
    const findMatchingMember = () => {
        const members = JSON.parse(localStorage.getItem("members") || "[]");
        const found = members.find(m => m && normalizeEmail(m.email) === normalizedInputEmail && m.password === password);
        if (found) return found;
        try {
            const own = JSON.parse(localStorage.getItem("own_member_record") || "null");
            if (own && normalizeEmail(own.email) === normalizedInputEmail && own.password === password) {
                return own;
            }
        } catch (_) {}
        return null;
    };

    const m = findMatchingMember();
    if (m) {
        if (m.status === "rejected") {
            return { success: false, message: "Üyelik başvurunuz yönetim tarafından reddedilmiştir." };
        }
        const session = setCurrentUserSession({
            email: m.email,
            role: "member",
            fullName: m.fullName || "Üye",
            memberNo: m.memberNo || ""
        });
        return { success: true, role: "member", user: session };
    }
    return { success: false, message: "E-posta adresi veya şifre hatalı." };
}

function logout() {
    clearCurrentUserSession();
    const isSubdir = window.location.pathname.includes("/member/") || window.location.pathname.includes("/admin/");
    window.location.href = isSubdir ? "../index.html" : "index.html";
}

function checkAccess(requiredRole) {
    const user = getCurrentUser();
    if (!user) {
        const isSubdir = window.location.pathname.includes("/member/") || window.location.pathname.includes("/admin/");
        window.location.href = isSubdir ? "../login.html" : "login.html";
        return false;
    }
    if (requiredRole && user.role !== requiredRole) {
        const isSubdir = window.location.pathname.includes("/member/") || window.location.pathname.includes("/admin/");
        window.location.href = isSubdir ? "../index.html" : "index.html";
        return false;
    }
    return true;
}

// Sayfa yüklendiğinde veritabanını kur ve canlı bulut API'sinden en güncel halini çek
initializeDatabase();
window.__initialSyncPromise = syncDataFromServer();
