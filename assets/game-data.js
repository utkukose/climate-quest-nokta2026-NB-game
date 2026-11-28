/* NOKTA Climate Quest: all texts of the game in Turkish and English.
   Numbers marked as NOKTA data come from the synthetic dataset of the NOKTA workshop
   (two-round means, https://github.com/utkukose/env-data-ai-nokta2026-NB-workshop). */
(function () {
  "use strict";
  function L(tr, en) { return { tr: tr, en: en }; }

  var ui = {
    title: L("NOKTA İklim Macerası", "NOKTA Climate Quest"),
    subtitle: L("Kampüsü keşfet, kayıp canlıları bul, iklim için çözüm üret.", "Explore the campus, find the lost creatures, build climate solutions."),
    story: L("Dün geceki fırtına ve sıcak hava dalgası kampüsü alt üst etti. NOKTA saha gönüllüsü olarak sırt çantanızdaki ölçüm istasyonuyla beş bölümü dolaşacaksınız. Isı adasını, kirli havayı, atıkları, su ve enerji israfını inceleyecek, yolunu kaybetmiş canlıları bulup onlara yardım edeceksiniz. Her canlı size doğa ve iklim hakkında yeni bir şey öğretecek. Sonunda bulgularınızla bir çözüm kartı hazırlayacaksınız. Oyun yaklaşık 40-50 dakika sürer.",
      "Last night's storm and the heat wave turned the campus upside down. As a NOKTA field volunteer, you walk through five levels with the measurement station in your backpack. You study the heat island, polluted air, waste, and the waste of water and energy, and you find lost creatures and help them. Every creature teaches you something new about nature and climate. At the end you build a solution card from your findings. The game takes about 40 to 50 minutes."),
    newGame: L("Yeni oyun", "New game"),
    cont: L("Kaldığım yerden", "Continue"),
    levels: L("Bölümler", "Levels"),
    journal: L("Saha günlüğü", "Field journal"),
    controls: L("Kontroller", "Controls"),
    settings: L("Ayarlar", "Settings"),
    language: L("Dil", "Language"),
    graphics: L("Grafik kalitesi", "Graphics quality"),
    high: L("Yüksek", "High"),
    low: L("Düşük (eski telefonlar için)", "Low (for older phones)"),
    nameLabel: L("Adınız ya da takma adınız (sonuç kartında görünür)", "Your name or nickname (shown on the result card)"),
    namePh: L("ör. Deniz K.", "e.g. Alex K."),
    begin: L("Başla", "Start"),
    next: L("Devam", "Next"),
    ok: L("Tamam", "OK"),
    close: L("Kapat", "Close"),
    check: L("Kontrol", "Check"),
    back: L("Geri", "Back"),
    retry: L("Yeniden dene", "Try again"),
    menu: L("Menü", "Menu"),
    resume: L("Oyuna dön", "Resume"),
    mainMenu: L("Ana menü", "Main menu"),
    restartLevel: L("Bölümü yeniden başlat", "Restart level"),
    resetAll: L("Bütün ilerlemeyi sil", "Erase all progress"),
    resetConfirm: L("Bütün ilerleme, test cevapları ve sonuçlar silinecek. Emin misiniz?", "All progress, test answers and results will be erased. Are you sure?"),
    objectives: L("Hedefler", "Objectives"),
    cards: L("Bilgi kartı", "Knowledge cards"),
    eco: L("Çevre puanı", "Eco points"),
    level: L("Bölüm", "Level"),
    locked: L("Kilitli", "Locked"),
    play: L("Oyna", "Play"),
    replay: L("Yeniden oyna", "Play again"),
    stars: L("Yıldız", "Stars"),
    interact: L("Etkileşim", "Interact"),
    jump: L("Zıpla", "Jump"),
    pressE: L("E", "E"),
    newCard: L("Yeni bilgi kartı", "New knowledge card"),
    gateOpen: L("Kapı açıldı! Çıkıştaki ışık halkasına ilerleyiniz.", "The gate is open! Walk to the ring of light at the exit."),
    checkpoint: L("Kontrol noktası kaydedildi", "Checkpoint saved"),
    fell: L("Düştünüz, son kontrol noktasına dönüldü.", "You fell and are back at the last checkpoint."),
    carHit: L("Yola çıkılmaz! Karşıya üst geçitten geçiniz.", "Stay off the road! Cross by the footbridge."),
    exitLocked: L("Çıkış henüz kapalı. Önce hedefleri tamamlayınız.", "The exit is still closed. Complete the objectives first."),
    levelDone: L("Bölüm tamamlandı!", "Level complete!"),
    toNext: L("Sonraki bölüm", "Next level"),
    toTest: L("Son teste geç", "Go to the final test"),
    correct: L("Doğru", "Correct"),
    wrong: L("Henüz değil", "Not yet"),
    carrying: L("Taşınan", "Carrying"),
    empty: L("Boş", "Empty"),
    noCards: L("Henüz bilgi kartı yok. Kartlar hedefleri tamamladıkça açılır.", "No knowledge cards yet. Cards open as you complete objectives."),
    source: L("Kaynak", "Source"),
    outcome: L("Kazanım", "Outcome"),
    helpTitle: L("Kontroller", "Controls"),
    helpKeys: L("<b>Hareket:</b> W A S D ya da ok tuşları · <b>Yürüme:</b> Hareket sırasında Shift basılı tutulur · <b>Zıplama:</b> Boşluk · <b>Etkileşim:</b> E ya da Enter · <b>Kamera:</b> Fareyle sürükleme, yakınlaştırma için tekerlek · <b>Kamerayı arkaya alma:</b> C · <b>Saha günlüğü:</b> J · <b>Menü:</b> Esc",
      "<b>Move:</b> W A S D or arrow keys · <b>Walk:</b> Hold Shift while moving · <b>Jump:</b> Space · <b>Interact:</b> E or Enter · <b>Camera:</b> Drag with the mouse, wheel to zoom · <b>Camera behind you:</b> C · <b>Field journal:</b> J · <b>Menu:</b> Esc"),
    helpTouch: L("<b>Dokunmatik ekran:</b> Sol alttaki çubukla hareket ediniz. Çubuk az itildiğinde karakter yürür, sonuna kadar itildiğinde koşar. Sağdaki düğmelerle zıplayınız ve etkileşime geçiniz. Ekranın sağ yarısında parmağınızı kaydırarak kamerayı döndürebilirsiniz.",
      "<b>Touch screen:</b> Move with the stick at the bottom left. A small push walks and a full push runs. Jump and interact with the buttons on the right. Slide a finger on the right half of the screen to turn the camera."),
    helpGoal: L("Her bölümde sol üstteki hedefleri sırayla tamamlayınız. Karakterin üstündeki ok ve yerdeki ışık sütunu bir sonraki hedefi gösterir. Her bölümde üç parlayan yaprak saklıdır; yaprakların hepsi bulunduğunda bir yıldız kazanılır. Soruları ve bulmacaları ilk denemede çözmek de bir yıldız kazandırır. Her bölümde bulunması gereken üç kayıp canlı da vardır: Hedef listesindeki sinyal çubukları yaklaştıkça dolar.",
      "In each level, complete the objectives at the top left in order. The arrow above your character and the column of light on the ground point to the next objective. Each level hides three glowing leaves, and finding all of them earns a star. Solving the questions and puzzles at the first try earns another star. Every level also has three lost creatures to find: The signal bars in the list of objectives fill up as you get closer."),
    preTitle: L("Ön test", "Pre-test"),
    preIntro: L("Oyuna başlamadan önce 15 kısa soru var. Bu sorular not için değil, oyunun size ne kazandırdığını ölçmek içindir. Emin olmadığınız soruda size en doğru gelen seçeneği işaretleyiniz. Oyunun sonunda aynı soruları yeniden cevaplayacaksınız.",
      "Before the game there are 15 short questions. They are not graded: They measure what the game adds to your knowledge. If you are not sure, choose the option that seems most right to you. At the end of the game you will answer the same questions again."),
    postTitle: L("Son test", "Final test"),
    postIntro: L("Tebrikler, bütün bölümleri tamamladınız! Şimdi başta cevapladığınız 15 soruyu yeniden cevaplayınız. Ardından her sorunun doğru cevabını ve açıklamasını göreceksiniz.",
      "Congratulations, you have finished all levels! Now answer the same 15 questions as at the start. Afterwards you will see the right answer and an explanation for each question."),
    question: L("Soru", "Question"),
    saved: L("Cevabınız kaydedildi.", "Your answer has been saved."),
    review: L("Cevapların açıklaması", "Explanation of the answers"),
    yourAnswer: L("Cevabınız", "Your answer"),
    rightAnswer: L("Doğru cevap", "Right answer"),
    toResults: L("Sonuç kartına geç", "Go to the result card"),
    resultTitle: L("Sonuç kartı", "Result card"),
    resName: L("Ad", "Name"),
    resDate: L("Tarih", "Date"),
    resPre: L("Ön test", "Pre-test"),
    resPost: L("Son test", "Final test"),
    resGain: L("Kazanç", "Gain"),
    resTime: L("Oyun süresi", "Playing time"),
    resStars: L("Yıldızlar", "Stars"),
    resCards: L("Bilgi kartları", "Knowledge cards"),
    resEco: L("Çevre puanı", "Eco points"),
    resByOutcome: L("Kazanımlara göre sonuçlar (ön test → son test)", "Results by learning outcome (pre-test → final test)"),
    resCard: L("Çözüm kartı", "Solution card"),
    resCode: L("Denetim kodu", "Check code"),
    copy: L("Metni kopyala", "Copy the text"),
    copied: L("Sonuç metni panoya kopyalandı.", "The result text has been copied."),
    download: L("Dosya olarak indir", "Download as a file"),
    print: L("Yazdır", "Print"),
    minutes: L("dakika", "minutes"),
    shareNote: L("Sonuç metnini öğretmeninize iletiniz. Denetim kodu, metnin değiştirilip değiştirilmediğini anlamaya yardım eder.", "Send the result text to your teacher. The check code helps to see whether the text has been changed."),
    graphicsNote: L("Oyun takılıyorsa grafik kalitesini düşürünüz.", "If the game stutters, lower the graphics quality."),
    noWebgl: L("Bu tarayıcı 3B grafikleri (WebGL) çalıştıramıyor. Lütfen güncel bir Chrome, Edge, Firefox ya da Safari ile açınız.", "This browser cannot run 3D graphics (WebGL). Please open the game in a current Chrome, Edge, Firefox or Safari."),
    meterTitle: L("PM2,5 ölçer", "PM2.5 meter"),
    meterNote: L("oyun içi temsilî değer", "simulated in-game value"),
    meterRef: L("Referansa göre {v}", "{v} vs reference"),
    meterHumid: L("nem düzeltmeli", "humidity-corrected"),
    eduNote: L("Oyundaki ölçer ve puanlar öğretim amaçlı temsilî değerlerdir. NOKTA verisi olarak belirtilen sayılar NOKTA atölyesinin sentetik veri setinden alınmıştır.", "The meter and the points in the game are simulated values for teaching. Numbers marked as NOKTA data come from the synthetic dataset of the NOKTA workshop."),
    credits: L("Prof. Dr. Utku Köse · NOKTA projesi için hazırlanmıştır.", "Prof. Dr. Utku Kose · Prepared for the NOKTA project."),
    levelN: L("{n}. bölüm", "Level {n}"),
    camBehind: L("Kamerayı arkaya al", "Camera behind you"),
    sure: L("Emin misiniz?", "Are you sure?"),
    yes: L("Evet", "Yes"),
    cancel: L("Vazgeç", "Cancel"),
    confirmNew: L("Kayıtlı bir oyun var. Yeni oyun başlatılırsa ön test, bölümler ve sonuçlar dahil bütün ilerleme silinir.", "There is a saved game. Starting a new game erases all progress, including the pre-test, the levels and the results."),
    needName: L("Lütfen en az iki karakterlik bir ad ya da takma ad yazınız.", "Please enter a name or nickname of at least two characters."),
    testProgress: L("Soru {i} / {n}", "Question {i} of {n}"),
    finish: L("Bitir", "Finish"),
    preDone: L("Ön test tamamlandı, teşekkürler! Cevaplarınız kaydedildi. Şimdi ilk bölüm başlıyor.", "The pre-test is complete, thank you! Your answers have been saved. The first level starts now."),
    reviewIntro: L("Ön testte {pre}/{n}, son testte {post}/{n} doğru cevap verdiniz. Aşağıda her sorunun doğru cevabı ve açıklaması yer almaktadır.", "You answered {pre} of {n} questions correctly in the pre-test and {post} of {n} in the final test. Below are the right answer and an explanation for each question."),
    answersPre: L("Ön test cevapları", "Pre-test answers"),
    answersPost: L("Son test cevapları", "Final test answers"),
    answersNote: L("Harfler, oyunun veri dosyasındaki seçenek sırasını gösterir (A ilk seçenektir).", "The letters follow the option order in the data file of the game (A is the first option)."),
    verifyLink: L("Öğretmenler için: Sonuç metnini doğrulama", "For teachers: Verify a result text"),
    verifyTitle: L("Sonuç metnini doğrulama", "Verify a result text"),
    verifyIntro: L("Öğrencinin gönderdiği sonuç metninin tamamını aşağıya yapıştırınız. Denetim kodu metnin kalan kısmıyla uyuşuyorsa metin oyunun ürettiği biçimde, değiştirilmeden gelmiştir.", "Paste the whole result text sent by a student below. If the check code matches the rest of the text, the text arrived as the game produced it, without changes."),
    verifyBtn: L("Doğrula", "Verify"),
    verifyOk: L("Denetim kodu uyuşuyor. Metin değiştirilmemiş görünüyor.", "The check code matches. The text appears unchanged."),
    verifyBad: L("Denetim kodu uyuşmuyor. Metin sonradan değiştirilmiş olabilir.", "The check code does not match. The text may have been changed."),
    verifyNone: L("Metinde sonuç kartı başlığı ya da denetim kodu bulunamadı.", "No result card title or check code was found in the text."),
    introKeys: L("Hareket: W A S D ya da ok tuşları · Zıplama: Boşluk · Etkileşim: E · Kamera: Fareyle sürükleme · Menü: Esc", "Move: W A S D or arrow keys · Jump: Space · Interact: E · Camera: Drag with the mouse · Menu: Esc"),
    introTouch: L("Sol alttaki çubukla yürüyünüz. Sağdaki düğmelerle zıplayınız ve etkileşime geçiniz. Kamerayı parmağınızı ekranda kaydırarak döndürebilirsiniz.", "Walk with the stick at the bottom left. Jump and interact with the buttons on the right. Slide a finger on the screen to turn the camera."),
    starDone: L("Bölüm tamamlandı", "Level completed"),
    starLeaves: L("Üç parlayan yaprak bulundu", "All three glowing leaves found"),
    starClean: L("Bütün sorular ve bulmacalar ilk denemede çözüldü", "All questions and puzzles solved at the first try"),
    levelSummary: L("Bu bölümün bilgi kartları: {got}/{all} · Kazanılan çevre puanı: {eco} (bölüm bitirme ödülü dahil)", "Knowledge cards of this level: {got}/{all} · Eco points earned: {eco} (including the completion bonus)"),
    needPre: L("Bölümler ön test tamamlandıktan sonra açılır. Ana menüden “Yeni oyun” ile başlayınız.", "The levels open after the pre-test. Start with “New game” in the main menu."),
    needLevels: L("Son test, beş bölüm de tamamlandıktan sonra açılır.", "The final test opens after all five levels are complete."),
    journalIntro: L("Bilgi kartları hedefleri tamamladıkça açılır. Her kartta ilgili kazanımın kodu ve kaynağı yazılıdır. Koda dokunduğunuzda kazanımın tamamı görünür.", "Knowledge cards open as you complete objectives. Each card shows the code of its learning outcome and its source. Point at the code to see the full outcome."),
    cardLocked: L("Henüz açılmadı", "Not opened yet"),
    toCheckpoint: L("Son kontrol noktasına dön", "Back to the last checkpoint"),
    checkpointBack: L("Son kontrol noktasına dönüldü.", "Back at the last checkpoint."),
    restartConfirm: L("Bu bölümdeki ilerleme silinecek ve bölüm baştan başlayacak. Kazandığınız bilgi kartları korunur.", "The progress in this level will be erased and the level starts again. The knowledge cards you have earned are kept."),
    leafFound: L("Parlayan yaprak bulundu! +5 çevre puanı", "Glowing leaf found! +5 eco points"),
    leaves: L("Parlayan yapraklar", "Glowing leaves"),
    measuring: L("Ölçülüyor...", "Measuring..."),
    fixing: L("Onarılıyor...", "Fixing..."),
    hintArrow: L("Karakterin üstündeki sarı ok ve yerdeki ışık sütunu bir sonraki hedefi gösteriyor. Hedeflerin listesi sol üsttedir.", "The yellow arrow above your character and the column of light on the ground show the next objective. The list of objectives is at the top left."),
    tryOther: L("Başka bir seçeneği deneyiniz.", "Try another option."),
    selCount: L("Seçilen: {n}/{m}", "Selected: {n}/{m}"),
    sumLine: L("Toplam {unit}: {v} · Hedef: en az {target}", "Total {unit}: {v} · Target: at least {target}"),
    lightOn: L("Işık açık", "Light on"),
    lightOff: L("Işık kapalı", "Light off"),
    minute: L("dakika", "minute"),
    markN: L("{n}. işaretli bölüm", "Marked part {n}"),
    choose: L("Seçiniz", "Choose"),
    pickAll: L("Dört işaretli bölümün her biri için bir seçim yapınız.", "Make a choice for each of the four marked parts."),
    noRef: L("referans bekleniyor", "reference pending"),
    rh: L("Bağıl nem", "Relative humidity"),
    actTalk: L("Konuş", "Talk"),
    actMeasure: L("Ölçüm yap", "Measure"),
    actRead: L("Oku", "Read"),
    actPlan: L("Planı kur", "Make the plan"),
    actDoc: L("Kaynağı belgele", "Document the source"),
    actPick: L("Al", "Pick up"),
    actDrop: L("Kutuya at", "Put in the bin"),
    actFix: L("Onar", "Fix"),
    actSolve: L("Boruları bağla", "Connect the pipes"),
    actUse: L("Kullan", "Use"),
    actCheck: L("İncele", "Check"),
    actPresent: L("Sun", "Present"),
    actHelp: L("Yardım et", "Help"),
    lostObj: L("Kayıp canlıların bulunması", "Find the lost creatures"),
    lostIntro: L("Dün geceki fırtına ve sıcak hava dalgası kampüsteki canlıların yolunu şaşırttı. Bu bölümde yardım bekleyen üç canlı saklanıyor. Hedef listesindeki sinyal çubukları en yakın canlıya yaklaştıkça dolar.",
      "Last night's storm and the heat wave confused the wildlife of the campus. Three creatures are hiding in this level and need help. The signal bars in the list of objectives fill up as you get closer to the nearest one."),
    lostTag: L("Kayıp canlı", "Lost creature"),
    lostFirst: L("Çıkış açılmadan önce bu bölümdeki kayıp canlıların hepsini bulunuz. Sinyal çubuklarını izleyiniz.", "Before the exit opens, find all the lost creatures of this level. Follow the signal bars."),
    lostEco: L("+5 çevre puanı", "+5 eco points"),
    signal: L("Canlı sinyali", "Creature signal")
  };

  var outcomes = {
    K1: L("Yeşil alanların ve gölgenin kampüs mikroiklimini nasıl serinlettiğini açıklar.", "Explains how green areas and shade cool the microclimate of a campus."),
    K2: L("Ölçüm saatinin karşılaştırmayı nasıl yanıltabileceğini ve adil bir karşılaştırmanın nasıl kurulduğunu açıklar.", "Explains how the clock time of a measurement can mislead a comparison and how a fair comparison is set up."),
    K3: L("PM2,5'i tanımlar, kampüsteki yerel kaynaklarını ve bunları azaltan önlemleri tanır.", "Defines PM2.5 and recognizes its local sources on a campus and the measures that reduce them."),
    K4: L("Isınma, nem ve kayıt boşluğu gibi ölçüm hatalarını tanır ve eksik değerin sıfır olmadığını bilir.", "Recognizes measurement problems such as warm-up, humidity and gaps, and knows that a missing value is not zero."),
    K5: L("Atıkları Sıfır Atık renk kodlarına göre ayrıştırır ve atık hiyerarşisini sıralar.", "Sorts waste by the Zero Waste color codes and orders the waste hierarchy."),
    K6: L("Su ve enerji tasarrufu için kampüste uygulanabilir önlemleri seçer.", "Chooses practical measures that save water and energy on a campus."),
    K7: L("YZ'nin yazdığı metinlerde uydurma sayıları ve desteklenmeyen iddiaları ayırt eder.", "Tells invented numbers and unsupported claims apart in texts written by AI."),
    K8: L("Veriye dayanan bir çözüm önerisini sorun, dayanak, çözüm, uygulanabilirlik ve gençlerin rolüyle kurar.", "Builds a data-based proposal with problem, evidence, solution, feasibility and the role of young people."),
    K9: L("Küresel ısınmanın güncel düzeyini ve Paris Anlaşması'nın sıcaklık hedefini bilir.", "Knows the current level of global warming and the temperature goal of the Paris Agreement."),
    K10: L("Canlıların yaşam alanı ihtiyaçlarını ve ekosistemdeki görevlerini (tozlaşma, tohum dağılımı, toprak oluşumu, doğal zararlı kontrolü) tanır.", "Recognizes what living things need from their habitat and the work they do in ecosystems, such as pollination, seed dispersal, soil building and natural pest control."),
    K11: L("Sıcak hava dalgası, kuraklık, fırtına ve ısınmanın canlıları nasıl etkilediğini örneklerle açıklar.", "Explains with examples how heat waves, drought, storms and warming affect living things."),
    K12: L("Plastik, ışık ve hava kirliliğinin canlılara etkisini ve kirliliği gösteren canlıları tanır, canlıları koruyan gündelik davranışları seçer.", "Recognizes how plastic, light and air pollution affect living things and which living things signal pollution, and chooses everyday actions that protect them.")
  };

  var VAGUE = L("Sorun belirli ve ölçülebilir olmalıdır: Nerede, ne kadar, ne zaman?", "A problem must be specific and measurable: Where, how much, when?");
  var NOKTA = L("NOKTA atölyesi, sentetik veri (iki tur ortalaması)", "NOKTA workshop, synthetic data (two-round mean)");
  var cards = {
    hi: { o: "K1", title: L("Kentsel ısı adası", "Urban heat island"), text: L("Koyu renkli ve sert yüzeyler güneşi emer ve ısıyı tutar. Bitki örtüsü az olan yerler bu yüzden çevrelerinden daha sıcak olur. Buna ısı adası etkisi denir.", "Dark and hard surfaces absorb sunlight and store heat. Places with little vegetation therefore become warmer than their surroundings. This is called the heat island effect."), src: L("Genel bilgi", "General knowledge") },
    sunny: { o: "K1", title: L("Güneşli meydan", "Sunny square"), text: L("Kampüs A'da güneşe açık sert zemin, iki turun ortalamasında sakin referans noktasından 3,5 °C daha sıcak ölçüldü.", "On Campus A the sunny hard surface measured 3.5 °C warmer than the quiet reference point, averaged over two rounds."), src: NOKTA },
    shade: { o: "K1", title: L("Gölgenin etkisi", "The effect of shade"), text: L("Kampüs A'da iki bina arasındaki gölgeli geçit, referans noktasından 1,4 °C daha serin ölçüldü. Gölge doğrudan güneş ışınımını keser.", "On Campus A the shaded passage between two buildings measured 1.4 °C cooler than the reference point. Shade blocks direct sunlight."), src: NOKTA },
    green: { o: "K1", title: L("Yeşil alan serinletir", "Green areas cool"), text: L("Kampüs A'da yeşil alan, referans noktasından 1,1 °C daha serin ölçüldü. Ağaçlar gölge verir ve yapraklarından su buharlaştırarak çevrelerini serinletir.", "On Campus A the green area measured 1.1 °C cooler than the reference point. Trees give shade and cool their surroundings by evaporating water from their leaves."), src: NOKTA },
    fair: { o: "K2", title: L("Adil karşılaştırma", "A fair comparison"), text: L("Sabah hava ısındıkça geç ölçülen yer daha sıcak görünür. NOKTA'da 2. tur aynı saatlerde ama ters sırayla yapılır. Böylece her noktanın iki ölçümünün ortalama saati aynı olur ve saatin etkisi dengelenir.", "As the morning warms, the place measured later looks warmer. In NOKTA, Round 2 runs at the same clock times but in reverse order. The two visits of every point then have the same mean clock time, and the effect of the hour is balanced."), src: L("NOKTA atölyesi, 2. Bölüm", "NOKTA workshop, Part 2") },
    roof: { o: "K1", title: L("Yeşil çatı", "Green roof"), text: L("Bitkiyle kaplı bir çatı, güneşin ısıttığı çatı yüzeyini örter ve yağmur suyunun bir kısmını tutar. Böylece binanın serin kalmasına yardım eder.", "A roof covered with plants shades the roof surface that the sun would heat and holds back part of the rainwater. It helps the building stay cool."), src: L("Genel bilgi", "General knowledge") },
    albedo: { o: "K1", title: L("Açık renkli yüzeyler", "Light-colored surfaces"), text: L("Açık renkli zemin ve çatılar güneş ışığının daha büyük bölümünü yansıtır ve daha az ısınır.", "Light-colored pavements and roofs reflect a larger part of the sunlight and heat up less."), src: L("Genel bilgi", "General knowledge") },
    pm: { o: "K3", title: L("PM2,5 nedir?", "What is PM2.5?"), text: L("PM2,5, çapı 2,5 mikrometreden küçük toz ve duman parçacıklarıdır. Bu parçacıklar akciğerlerin derinlerine kadar ulaşabilir. Havadaki miktarları µg/m³ (metreküpte mikrogram) ile ölçülür.", "PM2.5 are dust and smoke particles smaller than 2.5 micrometers. They can reach deep into the lungs. Their amount in the air is measured in µg/m³ (micrograms per cubic meter)."), src: L("Genel bilgi", "General knowledge") },
    who: { o: "K3", title: L("Kısa ölçüm ve kılavuz değer", "Short readings and the guideline"), text: L("Dünya Sağlık Örgütü'nün PM2,5 için 24 saatlik kılavuz değeri 15 µg/m³'tür. 15 dakikalık bir ölçüm bu 24 saatlik değerle doğrudan karşılaştırılamaz.", "The World Health Organization guideline for PM2.5 is 15 µg/m³ over 24 hours. A 15-minute reading cannot be compared directly with this 24-hour value."), src: L("DSÖ hava kalitesi kılavuzları, 2021", "WHO air quality guidelines, 2021") },
    traffic: { o: "K3", title: L("Trafik ve PM2,5", "Traffic and PM2.5"), text: L("Kampüs B'de trafiğe yakın nokta, iki turun ortalamasında referans noktasından 7,8 µg/m³ daha yüksek PM2,5 gösterdi. Yaya yolunu egzozdan uzaklaştırmak soluduğumuz havayı iyileştirir.", "On Campus B the point near traffic showed 7.8 µg/m³ more PM2.5 than the reference point, averaged over two rounds. Moving footpaths away from exhaust improves the air people breathe."), src: NOKTA },
    idle: { o: "K3", title: L("Rölantide beklememek", "No idling"), text: L("Motoru çalışır hâlde bekleyen araç gereksiz egzoz demektir. Durak ve kapı önlerinde motoru kapatmak yerel kirliliği hemen azaltır.", "A vehicle waiting with its engine running means needless exhaust. Switching engines off at stops and entrances reduces local pollution at once."), src: L("Genel bilgi", "General knowledge") },
    smoke: { o: "K3", title: L("Dumansız girişler", "Smoke-free entrances"), text: L("Kampüs B'de öğrencilerin yoğun olduğu giriş, referans noktasından 3,8 µg/m³ daha yüksek PM2,5 gösterdi. Girişteki kısa süreli duman bulutları ortalamayı yükseltir.", "On Campus B the busy entrance showed 3.8 µg/m³ more PM2.5 than the reference point. Short smoke plumes at the door raise the average."), src: NOKTA },
    humid: { o: "K4", title: L("Nem tuzağı", "The humidity trap"), text: L("Nemli havada partiküller su çekip büyür. Optik sensör onları olduğundan fazla toz gibi sayar. NOKTA atölyesinde bu etki κ-Köhler düzeltmesiyle giderildi.", "In humid air, particles take up water and grow. An optical sensor then counts more dust than there is. In the NOKTA workshop this effect was corrected with the κ-Köhler formula."), src: L("NOKTA atölyesi, 1. Bölüm", "NOKTA workshop, Part 1") },
    colors: { o: "K5", title: L("Sıfır Atık renkleri", "Zero Waste colors"), text: L("Malzemeye göre ayrı biriktirmede kâğıt mavi, plastik sarı, cam yeşil, metal gri, biyobozunur (organik) atık kahverengi kutuya atılır. Geri kazanılamayan diğer atıklar koyu gri kutuya gider.", "When waste is collected by material, paper goes to blue, plastic to yellow, glass to green, metal to grey and biodegradable (organic) waste to brown. Other waste that cannot be recovered goes to dark grey."), src: L("Sıfır Atık Yönetmeliği ve uygulama usulleri", "Turkish Zero Waste Regulation and its procedures") },
    battery: { o: "K5", title: L("Atık pil", "Waste batteries"), text: L("Piller ağır metal içerebilir. Çöpe ya da geri dönüşüm kutusuna değil, atık pil toplama kutularına atılırlar.", "Batteries can contain heavy metals. They go to battery collection boxes, not to the bin or the recycling bins."), src: L("Genel bilgi", "General knowledge") },
    napkin: { o: "K5", title: L("Kirli peçete", "Dirty napkins"), text: L("Yağlı ve ıslak peçete ya da kâğıt havlu geri dönüştürülemez. Bunlar diğer atıklar kutusuna gider.", "Greasy and wet napkins or paper towels cannot be recycled. They go to the bin for other waste."), src: L("Üniversite sıfır atık rehberleri", "University zero waste guides") },
    compost: { o: "K5", title: L("Kompost", "Compost"), text: L("Meyve ve sebze artıkları, çay ve kahve posası kompostlanarak toprağa besin olarak döner. Böylece atık bir kaynağa dönüşür.", "Fruit and vegetable scraps, tea leaves and coffee grounds can be composted and return to the soil as nutrients. Waste becomes a resource."), src: L("Genel bilgi", "General knowledge") },
    hierarchy: { o: "K5", title: L("Önce azalt", "Reduce first"), text: L("Atık yönetiminin ilk adımı atığı oluşmadan önlemek ve azaltmaktır. Sonra yeniden kullanmak, ardından geri dönüştürmek gelir. Sıfır Atık yaklaşımı bu sırayı izler.", "The first step of waste management is to prevent and reduce waste. Reuse comes next, and recycling after that. The Zero Waste approach follows this order."), src: L("Sıfır Atık yaklaşımı", "Zero Waste approach") },
    tap: { o: "K6", title: L("Damlayan musluk", "A dripping tap"), text: L("Damlayan bir musluk küçük görünür, ama gün boyu durmadan su kaybettirir. Arızayı bildirmek ve onarmak en ucuz tasarruftur.", "A dripping tap looks small, but it loses water all day long. Reporting and fixing it is the cheapest saving there is."), src: L("Genel bilgi", "General knowledge") },
    rain: { o: "K6", title: L("Yağmur suyu hasadı", "Rainwater harvesting"), text: L("Çatıdan toplanan yağmur suyu bir depoda biriktirilip bahçe sulamasında kullanılabilir. Böylece şebeke suyu tasarruf edilir.", "Rainwater collected from roofs can be stored in a tank and used to water gardens. This saves tap water."), src: L("Genel bilgi", "General knowledge") },
    irrig: { o: "K6", title: L("Sulama zamanı", "When to water"), text: L("Sabah erken ya da akşam serinliğinde sulamak buharlaşmayı azaltır. Böylece aynı su bitkilere daha çok ulaşır.", "Watering early in the morning or in the cool of the evening reduces evaporation. More of the same water reaches the plants."), src: L("Genel bilgi", "General knowledge") },
    light: { o: "K6", title: L("Boş sınıfta ışık", "Lights in empty rooms"), text: L("Boş odalarda ışıkları kapatmak ve LED aydınlatma kullanmak elektrik tüketimini azaltır.", "Switching off lights in empty rooms and using LED lighting reduces electricity use."), src: L("Genel bilgi", "General knowledge") },
    solar: { o: "K6", title: L("Güneş enerjisi", "Solar power"), text: L("Çatıdaki güneş panelleri kampüsün elektriğinin bir bölümünü karşılayabilir. Fosil yakıtlardan üretilen elektriğe daha az ihtiyaç duyulur.", "Solar panels on roofs can cover part of the electricity of a campus. Less electricity from fossil fuels is then needed."), src: L("Genel bilgi", "General knowledge") },
    youth: { o: "K8", title: L("Gençlerin rolü", "The role of young people"), text: L("Öğrenciler ölçüm yapıp sonuçlarını paylaşarak, veriye dayanan önerilerle yönetime giderek ve gönüllü ekipler kurarak kampüste değişimi başlatabilir.", "Students can start change on campus by measuring and sharing their results, by taking data-based proposals to the administration and by forming volunteer teams."), src: L("NOKTA projesi", "NOKTA project") },
    warmup: { o: "K4", title: L("Isınma süresi", "Warm-up time"), text: L("İstasyon yeni bir yere taşındığında sensörlerin ortama uyum sağlaması zaman alır. NOKTA'da her ziyaretin ilk iki dakikası bu yüzden hesaplara katılmaz.", "When the station is moved to a new place, the sensors need time to adjust. In NOKTA the first two minutes of every visit are therefore left out of all calculations."), src: L("NOKTA atölyesi, 1. Bölüm", "NOKTA workshop, Part 1") },
    missing: { o: "K4", title: L("Eksik değer sıfır değildir", "A missing value is not zero"), text: L("NOKTA atölyesinde altı boş ölçüm sıfır yazıldığında ortalama sıcaklık 10,37 °C'den 7,54 °C'ye düştü. Kayıt boşluğu eksik değer olarak bırakılır ve raporda belirtilir.", "In the NOKTA workshop, writing six empty readings as zero dropped the mean temperature from 10.37 °C to 7.54 °C. A gap stays a missing value and is reported."), src: L("NOKTA atölyesi, 1. Bölüm", "NOKTA workshop, Part 1") },
    ai: { o: "K7", title: L("YZ'yi denetlemek", "Checking AI"), text: L("YZ asistanından sayıları bilmesini beklemeyiz, sayıları ona biz veririz. Yazdığı her sayı olgu tablosuyla karşılaştırılır. Dayanağı olmayan sayı ve kaynak metinden çıkarılır.", "An AI assistant is not expected to know the numbers: We give them to it. Every number it writes is compared with the fact table, and numbers or sources without support are removed."), src: L("NOKTA atölyesi, 5. Bölüm", "NOKTA workshop, Part 5") },
    claim: { o: "K7", title: L("İlişki ve neden", "Association and cause"), text: L("Saha ölçümleri neyin birlikte değiştiğini gösterir. Bir şeyin başka bir şeye yol açtığını göstermek için ise bilinçli bir değişiklik yapıp sonucunu ölçmek gerekir.", "Field measurements show what changes together. To show that one thing causes another, a deliberate change has to be made and its result measured."), src: L("NOKTA atölyesi, 5. Bölüm", "NOKTA workshop, Part 5") },
    paris: { o: "K9", title: L("1,5 °C hedefi", "The 1.5 °C goal"), text: L("Paris Anlaşması, küresel sıcaklık artışını sanayi öncesine göre 2 °C'nin oldukça altında tutmayı ve 1,5 °C ile sınırlamaya çalışmayı hedefler. WMO'ya göre 2024 yaklaşık 1,55 °C ile kayıtlardaki en sıcak yıl oldu. Hedef tek bir yılla değil, onlarca yıllık ortalamalarla değerlendirilir.", "The Paris Agreement aims to hold global warming well below 2 °C above pre-industrial levels and to pursue 1.5 °C. According to the WMO, 2024 was the warmest year on record at about 1.55 °C. The goal is judged by averages over decades, not by a single year."), src: L("WMO, 2025", "WMO, 2025") },
    cop31: { o: "K9", title: L("COP31 Antalya", "COP31 in Antalya"), text: L("BM İklim Değişikliği Konferansı COP31, 9-20 Kasım 2026 tarihlerinde Antalya'da yapıldı. Ülkeler burada iklim eylemlerini görüştü.", "The UN Climate Change Conference COP31 took place in Antalya, Türkiye, from 9 to 20 November 2026, where countries discussed their climate action."), src: L("UNFCCC", "UNFCCC") }
  };

  var test = [
    { o: "K1", q: L("NOKTA ölçümlerinde güneşli bir sabah, Kampüs A'daki hangi nokta sakin referans noktasından daha serin çıktı?", "In the NOKTA measurements on a sunny morning, which point on Campus A was cooler than the quiet reference point?"),
      opts: [L("Güneşe açık beton meydan", "The sunny concrete square"), L("Ağaçlık yeşil alan", "The green area with trees"), L("Trafiğe yakın nokta", "The point near traffic"), L("Öğrencilerin yoğun olduğu giriş", "The busy entrance")], a: 1,
      why: L("İki turun ortalamasında yeşil alan referanstan yaklaşık 1,1 °C daha serin, güneşli meydan ise 3,5 °C daha sıcaktı. Ağaçlar gölge verir ve yapraklarından su buharlaştırarak havayı serinletir.", "Averaged over two rounds, the green area was about 1.1 °C cooler than the reference and the sunny square 3.5 °C warmer. Trees give shade and cool the air by evaporating water from their leaves.") },
    { o: "K2", q: L("Bir turda yeşil alan saat 12:05'te, yol ise 10:25'te ölçüldü ve yeşil alan daha sıcak çıktı. En doğru yorum hangisidir?", "In one round the green area was measured at 12:05 and the road at 10:25, and the green area came out warmer. Which reading is the most correct?"),
      opts: [L("Yeşil alan yoldan daha sıcaktır.", "The green area is warmer than the road."), L("Isınan sabahta geç ölçülen yer sıcak görünür. Noktalar ters sırayla yeniden ölçülmeli ve iki turun ortalaması alınmalıdır.", "In a warming morning the place measured later looks warm. The points should be measured again in reverse order and the two rounds averaged."), L("Sensör bozuktur, ölçüm silinmelidir.", "The sensor is broken and the reading should be deleted."), L("Yalnızca öğle saatindeki ölçümler kullanılmalıdır.", "Only readings taken at noon should be used.")], a: 1,
      why: L("Ölçüm saati sonucu etkiler. NOKTA'da 2. tur ters sırayla yapılır; iki turun ortalamasında yeşil alan referanstan daha serin çıkar.", "The clock time affects the result. In NOKTA, Round 2 runs in reverse order, and averaged over both rounds the green area is cooler than the reference.") },
    { o: "K3", q: L("PM2,5 neyi ifade eder?", "What does PM2.5 stand for?"),
      opts: [L("2,5 metre yükseklikte ölçülen hava sıcaklığını", "Air temperature measured 2.5 m above the ground"), L("Çapı 2,5 mikrometreden küçük toz ve duman parçacıklarının havadaki miktarını", "The amount of dust and smoke particles smaller than 2.5 micrometers in the air"), L("Havadaki karbondioksit oranını", "The share of carbon dioxide in the air"), L("2,5 saatlik ortalama nemi", "Humidity averaged over 2.5 hours")], a: 1,
      why: L("PM2,5, çapı 2,5 mikrometreden küçük parçacıklardır ve akciğerlerin derinlerine ulaşabilir.", "PM2.5 are particles smaller than 2.5 micrometers that can reach deep into the lungs.") },
    { o: "K3", q: L("Kampüsteki bir otobüs durağında PM2,5'i azaltmak için en etkili ve uygulanabilir önlem hangisidir?", "Which measure is the most effective and practical way to reduce PM2.5 at a bus stop on campus?"),
      opts: [L("Durağı kapatmak", "Closing the stop"), L("Bekleyen araçların motorunu kapatmasını sağlamak", "Making waiting vehicles switch off their engines"), L("Durağa büyük bir vantilatör koymak", "Putting a large fan at the stop"), L("Ölçümleri yalnızca rüzgârlı günlerde yapmak", "Measuring only on windy days")], a: 1,
      why: L("Rölantide bekleyen motor gereksiz egzoz demektir. Motoru kapatmak durağın havasını hemen iyileştirir, toplu taşımayı da engellemez.", "An idling engine means needless exhaust. Switching it off improves the air at the stop at once and does not hinder public transport.") },
    { o: "K4", q: L("İstasyon birkaç dakika hiç kayıt almamışsa bu boşluk analizde nasıl ele alınmalıdır?", "If the station recorded nothing for a few minutes, how should this gap be treated in the analysis?"),
      opts: [L("Sıfır yazılmalıdır.", "It should be written as zero."), L("Eksik değer olarak bırakılmalı ve raporda belirtilmelidir.", "It should stay a missing value and be reported."), L("En yüksek değerle doldurulmalıdır.", "It should be filled with the highest value."), L("O günün bütün verisi silinmelidir.", "All data of that day should be deleted.")], a: 1,
      why: L("Eksik değer sıfır değildir. NOKTA atölyesinde altı boş ölçüm sıfır yazılınca ortalama sıcaklık 10,37 °C'den 7,54 °C'ye düştü.", "A missing value is not zero. In the NOKTA workshop, six empty readings written as zero dropped the mean temperature from 10.37 °C to 7.54 °C.") },
    { o: "K4", q: L("Çok nemli, sisli bir sabah optik partikül sensörü ne gösterebilir?", "On a very humid, foggy morning, what can an optical particle sensor show?"),
      opts: [L("Partikülleri olduğundan fazla", "More particles than there are"), L("Partikülleri olduğundan az", "Fewer particles than there are"), L("Nemden hiç etkilenmez.", "It is not affected by humidity at all."), L("Yalnızca sıcaklığı yanlış ölçer.", "It only measures temperature wrongly.")], a: 0,
      why: L("Partiküller nemli havada su çekip büyür ve sensör onları daha fazla toz gibi sayar. Ölçüm nem düzeltmesiyle değerlendirilmelidir.", "Particles take up water in humid air and grow, so the sensor counts more dust. The reading has to be corrected for humidity.") },
    { o: "K5", q: L("Atıklar malzemeye göre ayrı biriktirildiğinde boş bir plastik su şişesi hangi renkteki kutuya atılır?", "When waste is collected by material, which color of bin is an empty plastic water bottle for?"),
      opts: [L("Mavi", "Blue"), L("Sarı", "Yellow"), L("Yeşil", "Green"), L("Kahverengi", "Brown")], a: 1,
      why: L("Sıfır Atık renk kodlarında plastik sarı, kâğıt mavi, cam yeşil, metal gri, biyobozunur atık kahverengi kutuya gider.", "In the Zero Waste color codes, plastic goes to yellow, paper to blue, glass to green, metal to grey and biodegradable waste to brown.") },
    { o: "K5", q: L("Atık yönetiminde en öncelikli adım hangisidir?", "Which step has the highest priority in waste management?"),
      opts: [L("Geri dönüştürmek", "Recycling"), L("Yeniden kullanmak", "Reusing"), L("Atığı oluşmadan önlemek ve azaltmak", "Preventing and reducing waste"), L("Düzenli depolamak", "Landfilling")], a: 2,
      why: L("Atık hiyerarşisi önce önlemeyi ve azaltmayı, sonra yeniden kullanmayı, ardından geri dönüşümü önerir. Depolama en son seçenektir.", "The waste hierarchy puts prevention and reduction first, then reuse and then recycling. Landfill is the last option.") },
    { o: "K6", q: L("Kampüs bahçesini sulamak için en uygun zaman hangisidir?", "When is the best time to water a campus garden?"),
      opts: [L("Öğle sıcağında", "In the midday heat"), L("Sabah erken ya da akşam serinliğinde", "Early in the morning or in the cool of the evening"), L("Rüzgârlı bir öğleden sonra", "On a windy afternoon"), L("Saatin önemi yoktur.", "The time does not matter.")], a: 1,
      why: L("Serin saatlerde buharlaşma azdır, bu yüzden aynı su bitkilere daha çok ulaşır.", "Evaporation is low in the cool hours, so more of the same water reaches the plants.") },
    { o: "K7", q: L("Bir YZ asistanı rapora “Kampüsteki PM2,5'in %43'ü trafikten geliyor” yazmış, ama bu sayı ölçüm verilerinde yok. Ne yapılmalıdır?", "An AI assistant wrote “43 % of the PM2.5 on campus comes from traffic”, but this number is not in the measured data. What should be done?"),
      opts: [L("Rapor güvenilir göründüğü için cümle bırakılır.", "The sentence stays, because the report looks reliable."), L("Sayı olgu tablosuyla karşılaştırılır; dayanağı yoksa cümle çıkarılır.", "The number is compared with the fact table, and the sentence is removed if it has no support."), L("Sayı %40'a yuvarlanır.", "The number is rounded to 40 %."), L("Cümlenin sonuna “yaklaşık” yazılır.", "The word “about” is added to the sentence.")], a: 1,
      why: L("YZ asistanları akıcı ama uydurma sayılar yazabilir. Her sayı olgu tablosuyla denetlenir; dayanağı olmayan sayı metinden çıkarılır.", "AI assistants can write fluent but invented numbers. Every number is checked against the fact table, and a number without support is removed.") },
    { o: "K8", q: L("Bir çözüm kartının “dayanak” bölümüne hangisi yazılmalıdır?", "What belongs in the “evidence” field of a solution card?"),
      opts: [L("“Bence herkes bunu ister.”", "“I think everyone wants this.”"), L("“Yeşil alan, iki turun ortalamasında referans noktasından 1,1 °C daha serin ölçüldü.”", "“The green area measured 1.1 °C cooler than the reference point, averaged over two rounds.”"), L("“Bütçe ayrılırsa yapılır.”", "“It can be done if there is a budget.”"), L("“Bu fikir sosyal medyada çok beğenildi.”", "“This idea got many likes on social media.”")], a: 1,
      why: L("Dayanak, ölçülmüş ve tekrar denetlenebilir bir bulgudur. Görüş, bütçe ya da beğeni sayısı dayanak değildir.", "Evidence is a measured finding that can be checked again. An opinion, a budget or a number of likes is not evidence.") },
    { o: "K9", q: L("Paris Anlaşması küresel sıcaklık artışını sanayi öncesi döneme göre hangi düzeyde sınırlamayı hedefler?", "At what level does the Paris Agreement aim to limit global warming compared with pre-industrial times?"),
      opts: [L("3 °C'nin altında", "Below 3 °C"), L("2 °C'nin oldukça altında, mümkünse 1,5 °C", "Well below 2 °C, and if possible 1.5 °C"), L("0,5 °C", "0.5 °C"), L("Bir sınır belirlemez.", "It sets no limit.")], a: 1,
      why: L("Hedef 2 °C'nin oldukça altı ve mümkünse 1,5 °C'dir. WMO'ya göre 2024 yaklaşık 1,55 °C ile kayıtlardaki en sıcak yıl oldu, ama hedef onlarca yıllık ortalamalarla değerlendirilir.", "The goal is well below 2 °C and, if possible, 1.5 °C. According to the WMO, 2024 was the warmest year on record at about 1.55 °C, but the goal is judged by averages over decades.") },
    { o: "K10", q: L("Tozlaşma nedir?", "What is pollination?"),
      opts: [L("Arı gibi canlıların çiçekten çiçeğe polen taşıması", "Animals such as bees carrying pollen from flower to flower"), L("Bitkilerin yapraklarından su buharlaştırması", "Plants evaporating water from their leaves"), L("Toprağın solucanlar tarafından havalandırılması", "Earthworms letting air into the soil"), L("Çiçeklerin kuruyup dökülmesi", "Flowers drying up and falling off")], a: 0,
      why: L("Tozlaşmada polen bir çiçekten diğerine taşınır ve böylece meyve ile tohum oluşabilir. Arılar en önemli tozlayıcılardandır. Bu yüzden çiçekli ve ilaçsız alanlar önemlidir.", "In pollination, pollen is carried from one flower to another, so that fruits and seeds can form. Bees are among the most important pollinators. Flowering areas without pesticides therefore matter.") },
    { o: "K11", q: L("Uzun süren sıcak ve kurak bir yaz kampüsteki canlıları nasıl etkileyebilir?", "How can a long, hot and dry summer affect the living things on a campus?"),
      opts: [L("Göletler kuruyabilir, gölge ve su bulamayan hayvanlar zorlanabilir.", "Ponds can dry up, and animals that find no shade or water can struggle."), L("Canlılar yalnızca soğuktan etkilenir.", "Living things are affected only by cold."), L("Kuraklık bütün canlıların sayısını artırır.", "Drought increases the numbers of all living things."), L("Yalnızca insanlar etkilenir.", "Only people are affected.")], a: 0,
      why: L("Sıcak hava dalgaları ve kuraklık su kaynaklarını azaltır. Kurbağa gibi suya bağlı canlılar üreme yerlerini, kirpi gibi küçük hayvanlar ise serin sığınaklarını kaybedebilir. Gölge, su ve sulak alanlar onlara yardım eder.", "Heat waves and drought reduce the water available. Animals that depend on water, such as frogs, can lose their breeding places, and small animals such as hedgehogs can lose their cool shelter. Shade, water and wetlands help them.") },
    { o: "K12", q: L("Gece boş kalan binalarda gereksiz yanan dış ışıklar gece canlılarını nasıl etkiler?", "How do needless outdoor lights at empty buildings affect night animals?"),
      opts: [L("Doğal karanlığı bozar: Böcekler lambalara toplanır, ışıktan kaçan yarasalar yollarını kaybeder.", "They break the natural darkness: Insects gather at the lamps, and bats that avoid light lose their routes."), L("Hiç etkilemez.", "They have no effect."), L("Bütün yarasaların daha kolay avlanmasını sağlar.", "They help all bats hunt more easily."), L("Yalnızca elektrik faturasını etkiler.", "They only affect the electricity bill.")], a: 0,
      why: L("Buna ışık kirliliği denir. Gereksiz ışıkları kapatmak hem enerji tasarrufu sağlar hem de gece canlılarını korur.", "This is called light pollution. Switching off needless lights saves energy and protects night animals.") }
  ];

  /* ---------------- lost creatures: three per level ----------------
     Each creature teaches a topic beyond the measurements: habitats, the roles of living things,
     climate impacts on wildlife and everyday actions that protect it. */
  var GEN = L("Genel bilgi", "General knowledge");
  function Q(text, ok, w1, w2) { return { text: text, opts: [{ t: ok[0], ok: true, fb: ok[1] }, { t: w1[0], fb: w1[1] }, { t: w2[0], fb: w2[1] }] }; }
  var LOST = [
    {
      hedgehog: { o: "K11", name: L("Kirpi", "Hedgehog"), title: L("Kirpi ve sıcak hava dalgası", "The hedgehog and the heat wave"),
        say: L("Sıcaktan bunalmış bir kirpi, çitin dibinde gölge ve su arıyor.", "A hedgehog worn out by the heat is looking for shade and water at the foot of the hedge."),
        text: L("Sıcak hava dalgalarında kirpi gibi küçük memeliler serin bir sığınak ve su bulamazsa zorlanır. Sık çalılar, yaprak yığınları ve sığ bir kap su onlara yardım eder. Kirpiye süt verilmez, çünkü sütü sindiremez. Su yeterlidir.",
          "In heat waves, small mammals such as hedgehogs struggle when they find no cool shelter and no water. Dense shrubs, leaf piles and a shallow bowl of water help them. A hedgehog should never get milk, because it cannot digest it. Water is enough."),
        q: Q(L("Sıcak bir yaz gününde kirpiye en çok ne yardım eder?", "What helps a hedgehog most on a hot summer day?"),
          [L("Sık çalıların gölgesi ve sığ bir kap su", "The shade of dense shrubs and a shallow bowl of water"), L("Gölge ve su, sıcak hava dalgasında küçük canlıların hayatta kalmasını kolaylaştırır.", "Shade and water make it easier for small animals to get through a heat wave.")],
          [L("Bir kap süt", "A bowl of milk"), L("Kirpiler sütü sindiremez ve hastalanabilir. Onlara su verilmelidir.", "Hedgehogs cannot digest milk and may fall ill. They should get water.")],
          [L("Güneşli beton meydan", "The sunny concrete square"), L("Beton meydan gün boyu ısınır. Kirpinin ihtiyacı gölgedir.", "The concrete square heats up all day. The hedgehog needs shade.")]),
        safe: L("Kirpi çitin gölgesine yerleşti.", "The hedgehog settled in the shade of the hedge.") },
      bee: { o: "K10", name: L("Bal arısı", "Honeybee"), title: L("Arılar ve tozlaşma", "Bees and pollination"),
        say: L("Çiçekleri kuruyan meydanda yolunu kaybetmiş bir bal arısı nektar arıyor.", "A honeybee has lost its way over the square, where the flowers have dried up, and is searching for nectar."),
        text: L("Arılar ve diğer tozlayıcılar çiçekten çiçeğe polen taşır. Birçok meyve ve sebze bu tozlaşma sayesinde oluşur. Farklı zamanlarda çiçek açan bitkiler ve ilaçsız bahçeler arıları besler. Isparta'nın lavanta tarlaları da arıların sevdiği bir besin kaynağıdır.",
          "Bees and other pollinators carry pollen from flower to flower. Many fruits and vegetables form only through this pollination. Plants that flower at different times and gardens without pesticides feed bees. The lavender fields of Isparta are a favorite food source of bees as well."),
        q: Q(L("Arıların kampüste kalmasını en çok hangisi sağlar?", "What would keep bees on the campus best?"),
          [L("Lavanta gibi farklı zamanlarda çiçek açan bitkiler dikmek", "Planting flowers such as lavender that bloom at different times"), L("Sırayla açan çiçekler arılara yaz boyunca besin sağlar.", "Flowers that bloom one after another feed bees all summer.")],
          [L("Çiçekli alanları sık sık biçmek", "Mowing the flowering areas often"), L("Biçilen alanda çiçek kalmaz ve arılar besin bulamaz.", "A mown area has no flowers left, so bees find no food.")],
          [L("Bahçeye geniş etkili böcek ilacı sıkmak", "Spraying the garden with a broad insecticide"), L("Geniş etkili böcek ilaçları arıları da öldürebilir.", "Broad insecticides can kill bees as well.")]),
        safe: L("Arı yeşil çatıdaki lavantalara uçtu.", "The bee flew to the lavender on the green roof.") },
      sparrow: { o: "K10", name: L("Serçe", "House sparrow"), title: L("Şehir kuşlarının barınağı", "Shelter for city birds"),
        say: L("Fırtınada yuvası zarar gören bir serçe, durağın çatısında yeni bir yuva yeri arıyor.", "A sparrow whose nest was damaged in the storm is looking for a new nesting place on the roof of the shelter."),
        text: L("Serçeler çatı aralıklarında ve sık çalılarda yuva yapar. Birçok şehirde yuva yerleri ve yavruların beslendiği böcekler azaldığı için serçeler de azalmıştır. Kuş evleri, sık çalılar ve yerli ağaçlar şehir kuşlarına barınak sağlar.",
          "Sparrows nest in gaps under roofs and in dense shrubs. In many cities sparrows have declined, because nesting places and the insects that feed their chicks have become scarce. Nest boxes, dense shrubs and native trees give city birds shelter."),
        q: Q(L("Kampüste kuşlara barınak sağlamanın en uygun yolu hangisidir?", "Which is the best way to give birds shelter on campus?"),
          [L("Kuş evleri asmak, sık çalıları ve ağaçları korumak", "Putting up nest boxes and keeping dense shrubs and trees"), L("Kuş evleri ve sık bitki örtüsü kuşlara yuva ve saklanma yeri sağlar.", "Nest boxes and dense plants give birds places to nest and to hide.")],
          [L("Bütün çalıları kesip alanı açmak", "Cutting all the shrubs to open up the area"), L("Çalılar kesilince kuşlar saklanacak ve yuva yapacak yer bulamaz.", "Without shrubs, birds have nowhere to hide or to nest.")],
          [L("Kuşları ekmekle beslemek yeterlidir.", "Feeding the birds bread is enough."), L("Ekmek kuşlar için uygun bir besin değildir. Asıl ihtiyaç barınak ve doğal besindir.", "Bread is not suitable food for birds. What they really need is shelter and natural food.")]),
        safe: L("Serçe ağaçtaki kuş evine yerleşti.", "The sparrow moved into the nest box on the tree.") }
    },
    {
      lichen: { o: "K12", name: L("Liken", "Lichen"), title: L("Likenler ve temiz hava", "Lichens and clean air"),
        say: L("Fırtına parktaki yaşlı bir ağaçtan dal koparmış. Dalın üstü gri-yeşil likenlerle kaplı.", "The storm broke a branch off an old tree in the park. The branch is covered in grey-green lichens."),
        text: L("Likenler, bir mantar ile bir alg ya da siyanobakterinin birlikte yaşadığı canlılardır. Hava kirliliğine çok duyarlıdırlar. Temiz havalı yerlerde ağaç kabuklarında bol bulunur, kirli havada azalırlar. Bu yüzden hava kalitesinin canlı göstergesi olarak kullanılmaktadır.",
          "Lichens are living partnerships of a fungus with an alga or a cyanobacterium. They are very sensitive to air pollution. They grow richly on tree bark where the air is clean and become rare where it is polluted. They are therefore used as living indicators of air quality."),
        q: Q(L("Yoldan uzak parktaki ağaçlarda bol liken var, yol kenarındaki ağaçlarda ise neredeyse hiç yok. Bu neyi düşündürür?", "Trees in the park far from the road are covered in lichens, but trees by the road have almost none. What does this suggest?"),
          [L("Parkın havası yol kenarından daha temizdir.", "The air in the park is cleaner than by the road."), L("Likenler kirli havada zor yaşar. Ölçümlerle birlikte güçlü bir ipucudur.", "Lichens struggle in polluted air. Together with measurements, they are a strong clue.")],
          [L("Likenler ağaca zarar verir ve temizlenmelidir.", "Lichens harm the tree and should be removed."), L("Likenler ağaçtan besin almaz, yalnızca kabuğun üstünde yaşar.", "Lichens take no food from the tree. They only live on the bark.")],
          [L("Hiçbir anlamı yoktur, likenler rastgele dağılır.", "It means nothing, because lichens grow at random."), L("Likenlerin dağılımı rastgele değildir. Havanın temizliği bu dağılımı güçlü biçimde etkiler.", "Lichens do not grow at random. Clean air strongly affects where they grow.")]),
        safe: L("Liken bulundu ve saha günlüğüne eklendi.", "The lichen was found and added to the field journal.") },
      swallow: { o: "K11", name: L("Kırlangıç", "Barn swallow"), title: L("Göçmen kuşlar ve ısınan iklim", "Migratory birds and a warming climate"),
        say: L("Fırtınada sürüsünden ayrılan bir kırlangıç, fakülte girişinin sundurmasında dinleniyor.", "A swallow separated from its flock in the storm is resting on the canopy above the faculty door."),
        text: L("Kırlangıçlar kışı Afrika'da geçirir ve baharda yuva yapmak için geri döner. Isınan iklim, bazı göçmen kuşların geliş zamanını ve besin aldıkları böceklerin ortaya çıkış zamanını değiştirmektedir. Bu iki zaman uyuşmazsa yavrular yeterince besin bulamayabilir.",
          "Swallows spend the winter in Africa and return in spring to nest. A warming climate is changing when some migratory birds arrive and when the insects they feed on appear. If the two no longer match, the chicks may not find enough food."),
        q: Q(L("İklim ısındıkça göçmen kuşlar hangi sorunla karşılaşabilir?", "Which problem can migratory birds face as the climate warms?"),
          [L("Geliş zamanları ile besin aldıkları böceklerin ortaya çıkış zamanı uyuşmayabilir.", "Their arrival may no longer match the time when their insect food appears."), L("Bu uyuşmazlık yavruların beslenmesini zorlaştırabilir.", "Such a mismatch can make it hard to feed the chicks.")],
          [L("Kuşlar ısınmadan hiç etkilenmez.", "Birds are not affected by warming at all."), L("Göç ve kuluçka zamanı sıcaklığa bağlıdır, bu yüzden ısınma kuşları etkiler.", "Migration and breeding follow temperature, so warming does affect birds.")],
          [L("Kuşlar artık hiç göç etmez.", "Birds no longer migrate at all."), L("Göç sürmektedir. Değişen şey çoğunlukla zamanlamadır.", "Migration goes on. What changes is mostly the timing.")]),
        safe: L("Kırlangıç binanın saçağındaki yuvasına uçtu.", "The swallow flew to its nest under the eaves.") },
      squirrel: { o: "K10", name: L("Sincap", "Red squirrel"), title: L("Sincaplar ve unutulan tohumlar", "Squirrels and forgotten seeds"),
        say: L("Bir sincap, toprağa gömdüğü cevizlerin yerini unutmuş ve telaşla arıyor.", "A squirrel has forgotten where it buried its walnuts and is searching in a hurry."),
        text: L("Sincaplar kış için tohum ve cevizleri toprağa gömer, ama bir kısmının yerini unutur. Unutulan tohumların bir bölümü filizlenir ve yeni ağaçlar büyür. Hayvanların bitkilerin yayılmasına böyle yardım etmesine tohum dağılımı denir.",
          "Squirrels bury seeds and nuts for the winter, but they forget where some of them are. Part of the forgotten seeds sprout and grow into new trees. When animals help plants spread in this way, it is called seed dispersal."),
        q: Q(L("Sincabın unuttuğu cevizlerin bir kısmına ne olur?", "What happens to some of the walnuts the squirrel forgets?"),
          [L("Filizlenir ve yeni ağaçlar büyür.", "They sprout and grow into new trees."), L("Unutulan tohumlar ormanların yayılmasına yardım eder.", "Forgotten seeds help forests spread.")],
          [L("Hepsi çürür ve hiçbir işe yaramaz.", "They all rot and are of no use."), L("Bir kısmı çürüse de filizlenenler yeni ağaçlara dönüşür.", "Some rot, but those that sprout become new trees.")],
          [L("Toprağı kirletir.", "They pollute the soil."), L("Ceviz doğal bir tohumdur ve toprağı kirletmez.", "A walnut is a natural seed and does not pollute the soil.")]),
        safe: L("Sincap ağacına tırmandı.", "The squirrel climbed up its tree.") }
    },
    {
      turtle: { o: "K12", name: L("Deniz kaplumbağası", "Loggerhead sea turtle"), title: L("Deniz kaplumbağaları ve plastik", "Sea turtles and plastic"),
        say: L("Kumsala vuran plastik poşetlerin arasında bir deniz kaplumbağası yolunu şaşırmış.", "A sea turtle has lost its way among plastic bags washed up on the beach."),
        text: L("Denizdeki plastik poşetler, kaplumbağaların besini olan denizanalarına benzeyebilir. Yutulan plastik sindirimi engelleyebilir. Türkiye'nin Akdeniz kumsalları, Caretta caretta türü deniz kaplumbağalarının önemli yumurtlama alanlarıdır. Poşet kullanımını azaltmak ve kumsalda çöp bırakmamak onları korur.",
          "Plastic bags in the sea can look like jellyfish, which sea turtles eat. Swallowed plastic can block their digestion. The Mediterranean beaches of Türkiye are important nesting sites of the loggerhead turtle, Caretta caretta. Using fewer plastic bags and leaving no litter on beaches protects them."),
        q: Q(L("Plastik poşet deniz kaplumbağası için neden tehlikelidir?", "Why is a plastic bag dangerous for a sea turtle?"),
          [L("Denizanasına benzer ve kaplumbağa onu besin sanıp yutabilir.", "It looks like a jellyfish, so the turtle may swallow it as food."), L("Bu yüzden poşet ve plastik çöpün denize ulaşmaması çok önemlidir.", "That is why it matters so much that bags and plastic litter never reach the sea.")],
          [L("Yalnızca suyun rengini değiştirir.", "It only changes the color of the water."), L("Asıl tehlike, poşetin yutulması ya da hayvanlara dolanmasıdır.", "The real danger is that bags are swallowed or get wrapped around animals.")],
          [L("Tehlikeli değildir, denizde hemen çözünür.", "It is not dangerous, because it dissolves in the sea at once."), L("Plastik denizde çözünmez. Küçük parçalara ayrılır ve yıllarca kalır.", "Plastic does not dissolve in the sea. It breaks into small pieces that stay for years.")]),
        safe: L("Poşetler toplandı, kaplumbağa denize döndü.", "The bags were collected, and the turtle swam back to the sea.") },
      gull: { o: "K12", name: L("Martı", "Gull"), title: L("Açık çöp ve yaban hayatı", "Open rubbish and wildlife"),
        say: L("Yemek artıklarına alışmış bir martı, açık bırakılmış bir çöp poşetini karıştırıyor.", "A gull that has got used to food scraps is rummaging in a rubbish bag left open."),
        text: L("Açıkta bırakılan çöpler martı, kedi, köpek ve fare gibi canlıları insan yiyeceğine alıştırır. Bu besinler onlar için sağlıksızdır ve rüzgâr da çöpü etrafa saçar. Kapaklı çöp kutuları ve ayrıştırılmış atık hem canlıları hem de kampüsü korur.",
          "Rubbish left in the open gets gulls, cats, dogs and rats used to human food. This food is unhealthy for them, and the wind scatters the litter. Bins with lids and separated waste protect both the animals and the campus."),
        q: Q(L("Martıların çöpe alışmasını önlemenin en iyi yolu hangisidir?", "What is the best way to stop gulls getting used to rubbish?"),
          [L("Çöpleri kapaklı kutularda toplamak ve yemek artığı bırakmamak", "Collecting rubbish in bins with lids and leaving no food scraps"), L("Artık bulamayan martılar doğal besinlerine döner.", "Gulls that find no scraps go back to their natural food.")],
          [L("Martıları ekmek ve simitle beslemek", "Feeding the gulls bread and simit"), L("İnsan yiyeceği martılar için sağlıksızdır ve onları çöpe daha çok alıştırır.", "Human food is unhealthy for gulls and gets them even more used to rubbish.")],
          [L("Çöp poşetlerini gece dışarıda açık bırakmak", "Leaving rubbish bags open outside at night"), L("Açık çöp hem hayvanları çeker hem de rüzgârla etrafa saçılır.", "Open rubbish attracts animals and is blown around by the wind.")]),
        safe: L("Çöp poşeti kaldırıldı, martı denize doğru uçtu.", "The rubbish bag was cleared away, and the gull flew off over the sea.") },
      earthworm: { o: "K10", name: L("Solucan", "Earthworm"), title: L("Solucanlar ve verimli toprak", "Earthworms and fertile soil"),
        say: L("Yağmurdan sonra kaldırıma çıkan bir solucan, toprağa geri dönmeye çalışıyor.", "After the rain, an earthworm has crawled onto the paving and is trying to get back into the soil."),
        text: L("Solucanlar bitki artıklarını yiyerek toprağı havalandırır ve besinle zenginleştirir. Kompost yığınlarında organik atıkların verimli toprağa dönüşmesine yardım ederler. Organik atık çöpe değil komposta gittiğinde solucanlara da yaşam alanı olur.",
          "Earthworms eat plant remains, let air into the soil and enrich it with nutrients. In compost heaps they help organic waste turn into fertile soil. When organic waste goes to compost instead of the bin, it becomes a home for earthworms too."),
        q: Q(L("Solucanlar kompost yığınında ne iş yapar?", "What do earthworms do in a compost heap?"),
          [L("Organik atıkları parçalayıp verimli toprağa dönüşmesine yardım eder.", "They break down organic waste and help it turn into fertile soil."), L("Solucanlar doğanın geri dönüşüm ustalarıdır.", "Earthworms are the recyclers of nature.")],
          [L("Kompostu bozar, bu yüzden uzaklaştırılmalıdır.", "They spoil the compost and should be removed."), L("Tersine, solucanlar kompostun olgunlaşmasını hızlandırır.", "On the contrary, earthworms speed up composting.")],
          [L("Plastikleri ayrıştırır.", "They break down plastics."), L("Solucanlar plastiği ayrıştıramaz. Plastik sarı kutuya gider.", "Earthworms cannot break down plastic. Plastic goes to the yellow bin.")]),
        safe: L("Solucan toprağa geri döndü.", "The earthworm went back into the soil.") }
    },
    {
      frog: { o: "K11", name: L("Kurbağa", "Frog"), title: L("Kuraklık ve sulak alanlar", "Drought and wetlands"),
        say: L("Kuraklıkta göleti kuruyan bir kurbağa, çatlamış çamurun üstünde su arıyor.", "A frog whose pond dried up in the drought is looking for water on the cracked mud."),
        text: L("Kurbağaların yumurtaları ve iribaşları suda gelişir. Kuraklıkta göletler kuruyunca kurbağalar üreyecek yer bulamaz. Küçük göletler, yağmur bahçeleri ve sulak alanlar onlara sığınak olur. Kurak yıllarda göllerin ve sulak alanların suyu azaldığı için Isparta'daki Eğirdir Gölü gibi alanları korumak önemlidir.",
          "Frog eggs and tadpoles develop in water. When ponds dry up in a drought, frogs have nowhere to breed. Small ponds, rain gardens and wetlands give them shelter. Lakes and wetlands hold less water in dry years, so places such as Lake Eğirdir in Isparta need protection."),
        q: Q(L("Uzun bir kuraklık kurbağaları en çok nasıl etkiler?", "How does a long drought affect frogs most?"),
          [L("Göletler kurur ve yumurtalarla iribaşlar için su kalmaz.", "Ponds dry up, and no water is left for eggs and tadpoles."), L("Bu yüzden gölet ve sulak alanları korumak önemlidir.", "That is why protecting ponds and wetlands matters.")],
          [L("Hiç etkilemez, çünkü kurbağalar kuru yerde yaşar.", "Not at all, because frogs live on dry land."), L("Kurbağalar üremek için suya muhtaçtır.", "Frogs need water to breed.")],
          [L("Kurbağalar çoğalır, çünkü daha çok sinek olur.", "Frogs multiply, because there are more flies."), L("Sinek artsa bile su olmadan kurbağalar üreyemez.", "Even with more flies, frogs cannot breed without water.")]),
        safe: L("Kurbağa yeni gölete atladı.", "The frog hopped into the new pond.") },
      dragonfly: { o: "K12", name: L("Yusufçuk", "Dragonfly"), title: L("Yusufçuklar ve temiz su", "Dragonflies and clean water"),
        say: L("Bir yusufçuk, damlayan musluğun altındaki su birikintisini gölet sanmış.", "A dragonfly has mistaken the puddle under the dripping tap for a pond."),
        text: L("Yusufçukların larvaları aylarca, bazen yıllarca suyun içinde yaşar. Temiz ve oksijenli suya ihtiyaç duydukları için yusufçuklar sağlıklı bir göletin iyi bir göstergesidir. Yetişkin yusufçuklar sivrisinek gibi böcekleri avlar.",
          "Dragonfly larvae live in water for months, sometimes for years. Because they need clean water with enough oxygen, dragonflies are a good sign of a healthy pond. Adult dragonflies hunt insects such as mosquitoes."),
        q: Q(L("Bir gölette çok sayıda yusufçuk yaşaması neyi düşündürür?", "What does it suggest when many dragonflies live at a pond?"),
          [L("Göletin suyu büyük olasılıkla temiz ve sağlıklıdır.", "The water of the pond is probably clean and healthy."), L("Yusufçuk larvaları kirli suda zor yaşar.", "Dragonfly larvae struggle in polluted water.")],
          [L("Gölet kirlenmiştir.", "The pond is polluted."), L("Tersine, yusufçuklar temiz suya ihtiyaç duyar.", "On the contrary, dragonflies need clean water.")],
          [L("Gölette sivrisinekler çoğalacaktır.", "Mosquitoes will multiply in the pond."), L("Yusufçuklar ve larvaları sivrisinek avlar ve sayılarını azaltır.", "Dragonflies and their larvae hunt mosquitoes and keep their numbers down.")]),
        safe: L("Yusufçuk yeni gölete uçtu.", "The dragonfly flew to the new pond.") },
      bat: { o: "K12", name: L("Yarasa", "Bat"), title: L("Yarasalar ve ışık kirliliği", "Bats and light pollution"),
        say: L("Gece boyunca yanık kalan ışıklar yüzünden yolunu şaşıran bir yarasa, balkonun altına sığınmış.", "A bat confused by lights that stayed on all night is hiding under the balcony."),
        text: L("Gereksiz dış ışıklar gecenin doğal karanlığını bozar. Gece böcekleri lambaların çevresinde toplanıp tükenir, ışıktan kaçan yarasalar ise beslenme ve geçiş yollarını kaybeder. Buna ışık kirliliği denir. Gereksiz ışıkları kapatmak hem enerji tasarrufu sağlar hem de gece canlılarını korur.",
          "Needless outdoor lights break the natural darkness of the night. Night insects gather around lamps and die there, while bats that avoid light lose their feeding and travel routes. This is called light pollution. Switching off needless lights saves energy and protects night animals."),
        q: Q(L("Kampüsteki yarasaları korumak için hangisi yapılabilir?", "What can be done to protect the bats on campus?"),
          [L("Gereksiz dış ışıkları kapatmak ve gerekenlerin yalnızca aşağıyı aydınlatmasını sağlamak", "Switching off needless outdoor lights and making the necessary ones light only downwards"), L("Karanlık geçiş yolları yarasaların beslenmesini kolaylaştırır.", "Dark routes make it easier for bats to feed.")],
          [L("Bütün ağaçları güçlü projektörlerle aydınlatmak", "Lighting all trees with strong floodlights"), L("Güçlü ışıklar yarasaların geçiş yollarını bozar.", "Strong lights break up the routes that bats use.")],
          [L("Yarasaları binalardan uzaklaştırmak için gürültü yapmak", "Making noise to drive the bats away from the buildings"), L("Yarasalar sivrisinek gibi böcekleri avlar. Kovulmak yerine korunmalıdırlar.", "Bats hunt insects such as mosquitoes. They should be protected, not driven away.")]),
        safe: L("Yarasa ağaçtaki yarasa kutusuna uçtu.", "The bat flew to the bat box on the tree.") }
    },
    {
      stork: { o: "K11", name: L("Leylek", "White stork"), title: L("Leylekler, göç ve sulak alanlar", "Storks, migration and wetlands"),
        say: L("Göç yolunda fırtınaya yakalanan bir leylek, yapay zekâ platformunun köşesine konmuş.", "A stork caught in the storm on its migration has landed on the corner of the AI platform."),
        text: L("Leylekler yazı Avrupa ve Anadolu'da geçirir, kışın Afrika'ya göç eder. Türkiye, göçmen kuşların kullandığı önemli göç yollarının üzerindedir. Sulak alanlar, leyleklerin yolculuk sırasında dinlenip beslendiği duraklardır. Kuraklık ve kuruyan sulak alanlar bu molaları zorlaştırmaktadır.",
          "White storks spend the summer in Europe and Anatolia and migrate to Africa for the winter. Türkiye lies on important flyways of migratory birds. Wetlands are the stops where storks rest and feed on their journey. Drought and drying wetlands make these stops harder."),
        q: Q(L("Göç eden leylekler için sulak alanlar neden önemlidir?", "Why are wetlands important for migrating storks?"),
          [L("Yolculuk sırasında dinlenip beslendikleri duraklardır.", "They are the stops where storks rest and feed on their journey."), L("Sulak alanlar kuruyunca göçmen kuşların molaları zorlaşır.", "When wetlands dry up, the stops of migratory birds become harder.")],
          [L("Leylekler suyu sevmez, sulak alanlar önemli değildir.", "Storks dislike water, so wetlands do not matter."), L("Leylekler sulak alanlarda kurbağa ve böcek avlar.", "Storks hunt frogs and insects in wetlands.")],
          [L("Leylekler yalnızca sulak alanlarda yuva yapar.", "Storks nest only in wetlands."), L("Leylekler yuvalarını çoğunlukla çatı, baca ve direklere yapar. Sulak alanlar ise beslenme yeridir.", "Storks mostly nest on roofs, chimneys and poles. Wetlands are where they feed.")]),
        safe: L("Leylek, salonun dışındaki direkte bulunan yuvasına uçtu.", "The stork flew to its nest on the pole outside the hall.") },
      owl: { o: "K10", name: L("Baykuş", "Owl"), title: L("Baykuşlar ve doğal zararlı kontrolü", "Owls and natural pest control"),
        say: L("Gün ışığında gözü kamaşan bir baykuş, rafın üstüne saklanmış.", "An owl dazzled by the daylight is hiding on top of the shelf."),
        text: L("Baykuşlar gece avlanır ve bir yılda çok sayıda fare yakalar. Bu, doğal zararlı kontrolüdür. Fare zehiri, zehirlenen fareyi yiyen baykuşu da öldürebilir. Kapalı çöpler ve baykuş yuvaları zehirden daha iyi bir çözümdür.",
          "Owls hunt at night and catch a great many mice in a year. This is natural pest control. Rat poison can also kill an owl that eats a poisoned mouse. Closed bins and owl nest boxes are a better answer than poison."),
        q: Q(L("Kampüsteki farelerle baş ederken baykuşları korumak için hangisi en uygundur?", "Which is the best way to deal with mice on campus while protecting owls?"),
          [L("Çöpleri kapalı tutmak ve baykuş yuvaları kurmak", "Keeping bins closed and putting up owl nest boxes"), L("Baykuşlar zehirsiz bir zararlı kontrolü sağlar.", "Owls give pest control without poison.")],
          [L("Her yere fare zehiri koymak", "Putting rat poison everywhere"), L("Zehirlenen fareyi yiyen baykuş da zehirlenebilir.", "An owl that eats a poisoned mouse can be poisoned too.")],
          [L("Yaşlı ağaçları kesmek", "Cutting down the old trees"), L("Yaşlı ağaçlar baykuşların barınağıdır.", "Old trees are where owls shelter.")]),
        safe: L("Baykuş duvardaki baykuş yuvasına yerleşti.", "The owl settled in the owl box on the wall.") },
      ladybug: { o: "K10", name: L("Uğur böceği", "Ladybird"), title: L("Uğur böcekleri ve gül bahçeleri", "Ladybirds and rose gardens"),
        say: L("Fırtınada saksıdaki Isparta gülüne sığınan bir uğur böceği, yaprak bitlerini arıyor.", "A ladybird that sheltered on a potted Isparta rose during the storm is looking for aphids."),
        text: L("Uğur böcekleri ve larvaları, bitkilere zarar veren yaprak bitlerini yer. Böylece bahçelerde doğal zararlı kontrolü yaparlar. Geniş etkili böcek ilaçları uğur böceklerini de öldürür. Isparta'nın simgesi olan yağ gülü bahçelerinde de bu küçük yardımcılar değerlidir.",
          "Ladybirds and their larvae eat aphids, which damage plants. In this way they act as natural pest control in gardens. Broad insecticides kill ladybirds as well. In the oil-rose gardens that are the symbol of Isparta, these small helpers are valuable too."),
        q: Q(L("Gül bahçesinde yaprak biti çoğaldığında doğaya en dost yaklaşım hangisidir?", "What is the most nature-friendly answer when aphids spread in a rose garden?"),
          [L("Uğur böceklerini korumak, ilacı yalnızca gerektiğinde ve gereken yere kullanmak", "Protecting ladybirds and spraying only when and where it is needed"), L("Doğal düşmanları korunursa yaprak bitleri çoğu zaman kendiliğinden azalır.", "When their natural enemies are protected, aphids often decline by themselves.")],
          [L("Bütün bahçeyi her hafta ilaçlamak", "Spraying the whole garden every week"), L("Geniş etkili ilaçlar uğur böceği ve arı gibi yararlı canlıları da öldürür.", "Broad sprays also kill useful animals such as ladybirds and bees.")],
          [L("Gülleri sökmek", "Pulling out the roses"), L("Sorun gül değildir. Doğal dengeyi korumak yeterlidir.", "The roses are not the problem. Keeping the natural balance is enough.")]),
        safe: L("Uğur böceği gülün yapraklarında işine döndü.", "The ladybird went back to work on the rose leaves.") }
    }
  ];

  /* ---------------- level texts ---------------- */
  var levels = [
    {
      id: "heat",
      title: L("Isı Adası", "Heat Island"),
      sign: L("NOKTA · Kampüs A", "NOKTA · Campus A"),
      adaMove: L("Ada sıcak meydandaki planlama masasına geçiyor. Ölçümleri tamamladınız, şimdi onunla görüşünüz.", "Ada is walking to the planning table on the sunny square. Your readings are complete; talk to her there."),
      table: L("Tema: Isı adası, gölge ve kentteki canlılar", "Theme: Heat island, shade and city wildlife"),
      desk: L("Çalıştay masası: Mikroiklim ve yeşil kampüs", "Workshop table: Microclimate and green campus"),
      intro: L("Güneşli bir sabah. Kampüsün bazı yerleri diğerlerinden belirgin biçimde daha sıcak. NOKTA istasyonuyla dört noktada ölçüm yapacak, sıcaklık farklarını adil biçimde yorumlayacak ve en sıcak meydanı serinletecek bir plan kuracaksınız.",
        "A sunny morning. Some places on the campus are clearly warmer than others. You will measure at four points with the NOKTA station, read the temperature differences fairly and plan how to cool the hottest square."),
      obj: {
        talk: L("Ada ile görüşme", "Talk to Ada"),
        ref: L("Referans noktasında (P3) ölçüm", "Measure at the reference point (P3)"),
        three: L("Üç noktada ölçüm", "Measure at three points"),
        fair: L("Ada'nın sorusunun cevaplanması", "Answer Ada's question"),
        plan: L("Meydanı serinletme planı", "Plan to cool the square"),
        exit: L("Çıkış kapısına ulaşma", "Reach the exit gate")
      },
      ada1: [
        L("Merhaba, ben Ada, NOKTA saha koordinatörüyüm. Sırt çantanızdaki kutu NOKTA istasyonudur: Sıcaklık, nem, PM2,5, karbondioksit ve ışığı ölçer.", "Hello, I am Ada, the NOKTA field coordinator. The box in your backpack is the NOKTA station: It measures temperature, humidity, PM2.5, carbon dioxide and light."),
        L("Bugün kampüsün sıcaklık farklarını çıkaracağız. Önce sakin referans noktası P3'te ölçüm yapınız. Diğer noktaları onunla karşılaştıracağız.", "Today we map the temperature differences of the campus. First measure at the quiet reference point P3. We will compare every other point with it."),
        L("Sonra güneşli meydanda (P4), gölgeli geçitte (P1) ve yeşil alanda (P6) ölçüm yapınız. Ölçüm pedinin üstüne çıkıp E tuşuna basmanız yeterli. Karakterin üstündeki ok sizi yönlendirecek.", "Then measure at the sunny square (P4), the shaded passage (P1) and the green area (P6). Step onto a measuring pad and press E. The arrow above your character will guide you.")
      ],
      read: {
        P3: L("P3 · Sakin referans. İki turun ortalaması 12,2 °C. Bu nokta kıyas noktasıdır: Diğer noktaların farkı buna göre hesaplanır.", "P3 · Quiet reference. Two-round mean 12.2 °C. This is the comparison point: The difference of every other point is computed from it."),
        P4: L("P4 · Güneşli meydan. İki turun ortalaması 15,8 °C, yani referanstan 3,5 °C daha sıcak.", "P4 · Sunny square. Two-round mean 15.8 °C, that is, 3.5 °C warmer than the reference."),
        P1: L("P1 · Gölgeli geçit. İki turun ortalaması 10,8 °C, yani referanstan 1,4 °C daha serin.", "P1 · Shaded passage. Two-round mean 10.8 °C, that is, 1.4 °C cooler than the reference."),
        P6: L("P6 · Yeşil alan. İki turun ortalaması 11,1 °C, yani referanstan 1,1 °C daha serin.", "P6 · Green area. Two-round mean 11.1 °C, that is, 1.1 °C cooler than the reference."),
        note: L("Değerler NOKTA atölyesindeki Kampüs A verisinden alınmıştır.", "The values come from Campus A in the NOKTA workshop data."),
        needRef: L("Önce referans noktası P3'te ölçüm yapınız. Diğer noktalar onunla karşılaştırılacak.", "First measure at the reference point P3. The other points will be compared with it.")
      },
      fairQ: {
        text: L("Bir soru: 1. turda yeşil alan 13,9 °C, yol ise 13,3 °C ölçmüştü. Ama yeşil alan saat 12:05'te, yol 10:25'te ölçülmüştü. Bu iki ölçüme göre yeşil alan yoldan daha sıcak mı?",
          "A question: In Round 1 the green area read 13.9 °C and the road 13.3 °C. But the green area was measured at 12:05 and the road at 10:25. Do these two readings show that the green area is warmer than the road?"),
        opts: [
          { t: L("Evet, ölçüm bunu gösteriyor.", "Yes, the reading shows it."), fb: L("Ölçüm saatleri farklı. Sabah ısındıkça geç ölçülen yer daha sıcak görünür.", "The clock times differ. As the morning warms, the place measured later looks warmer.") },
          { t: L("Hayır. Yeşil alan ısınan sabahta daha geç ölçüldü; iki turun ortalamasına bakmak gerekir.", "No. The green area was measured later in a warming morning, so the two rounds have to be averaged."), ok: true, fb: L("Doğru! 2. turda sıra tersine çevrilir. İki turun ortalamasında yeşil alan referanstan 1,1 °C daha serin çıkar.", "Right! Round 2 reverses the order. Averaged over both rounds, the green area is 1.1 °C cooler than the reference.") },
          { t: L("Sensör bozuk olmalı.", "The sensor must be broken."), fb: L("Sensör doğru ölçüyor olabilir. Sorun, karşılaştırmanın nasıl kurulduğunda.", "The sensor may well be right. The problem lies in how the comparison is set up.") }
        ]
      },
      plan: {
        title: L("Meydanı serinletme planı", "Plan to cool the square"),
        intro: L("Güneşli meydan referanstan 3,5 °C daha sıcak. Planlama masasından üç önlem seçiniz. Puanlar öğretim amaçlı temsilî değerlerdir; en az 3 serinletme puanına ulaşmanız gerekiyor.",
          "The sunny square is 3.5 °C warmer than the reference. Choose three measures on the planning table. The points are simulated for teaching; you need at least 3 cooling points."),
        pick: 3, target: 3, unit: L("serinletme puanı", "cooling points"),
        opts: [
          { id: "trees", v: 2, t: L("Gölge veren ağaçlar dikmek", "Planting shade trees"), fb: L("Ağaçlar gölge verir ve yapraklarından su buharlaştırarak havayı serinletir.", "Trees give shade and cool the air by evaporating water from their leaves.") },
          { id: "light", v: 1, t: L("Zemini açık renkli malzemeyle kaplamak", "Paving with light-colored material"), fb: L("Açık renkli yüzey güneş ışığının daha büyük bölümünü yansıtır.", "A light surface reflects a larger part of the sunlight.") },
          { id: "pergola", v: 1, t: L("Oturma alanına gölgelik kurmak", "Building a shade canopy over the seats"), fb: L("Gölgelik doğrudan güneş ışınımını keser.", "A canopy blocks direct sunlight.") },
          { id: "water", v: 1, t: L("Küçük bir su öğesi eklemek", "Adding a small water feature"), fb: L("Buharlaşan su çevresini biraz serinletir; tek başına etkisi sınırlıdır.", "Evaporating water cools its surroundings a little; on its own the effect is limited.") },
          { id: "asphalt", v: -2, t: L("Zemini koyu renkli asfaltla yenilemek", "Resurfacing with dark asphalt"), fb: L("Koyu yüzey güneşi emer ve meydanı daha da ısıtır.", "A dark surface absorbs sunlight and heats the square even more.") },
          { id: "parking", v: -1, t: L("Meydanı otoparka çevirmek", "Turning the square into a car park"), fb: L("Araçlar ve geniş sert zemin hem ısıyı hem de egzozu artırır.", "Cars and wide hard surfaces add both heat and exhaust.") }
        ],
        fail: L("Plan yeterince serinletmiyor. Isıyı artıran seçenekleri çıkarıp yeniden deneyiniz.", "The plan does not cool enough. Remove the options that add heat and try again."),
        win: L("Plan işe yarıyor! Meydan artık daha gölgeli ve daha serin.", "The plan works! The square is now shadier and cooler.")
      },
      roofText: L("Yeşil çatı: Bu çatının yarısı bitkiyle kaplı. Bitki örtüsü, güneşin ısıttığı çatı yüzeyini örter ve yağmur suyunun bir kısmını tutar.", "Green roof: Half of this roof is covered with plants. They shade the roof surface the sun would heat and hold back part of the rainwater."),
      adaEnd: L("Harika! Ölçümleriniz ve planınız, çalıştaydaki “Mikroiklim ve yeşil kampüs” masası için güçlü bir dayanak. Kapı açıldı, çıkıştaki ışık halkasına ilerleyiniz.", "Great! Your readings and your plan give strong evidence for the “Microclimate and green campus” table of the workshop. The gate is open; walk to the ring of light at the exit."),
      labels: { P3: L("P3 · Referans", "P3 · Reference"), P4: L("P4 · Güneşli meydan", "P4 · Sunny square"), P1: L("P1 · Gölgeli geçit", "P1 · Shaded passage"), P6: L("P6 · Yeşil alan", "P6 · Green area"), table: L("Planlama masası", "Planning table"), roof: L("Yeşil çatı", "Green roof") }
    },
    {
      id: "air",
      title: L("Temiz Hava", "Clean Air"),
      table: L("Tema: Hava kirliliği, likenler ve göçmen kuşlar", "Theme: Air pollution, lichens and migratory birds"),
      intro: L("Kampüsün en işlek yolu. Ölçüm istasyonunda artık bir PM2,5 ölçer var. Referans noktasında ölçüm yapacak, ölçerin yükseldiği yerlerde kirliliğin kaynaklarını bulacak ve her biri için gerçekçi bir önlem seçeceksiniz.",
        "The busiest road of the campus. The station now shows a PM2.5 meter. You will measure at the reference point, find the sources of pollution where the meter rises and choose a realistic measure for each of them."),
      obj: {
        talk: L("Ada ile görüşme", "Talk to Ada"),
        ref: L("Referans noktasında (P3) ölçüm", "Measure at the reference point (P3)"),
        sources: L("Kirlilik kaynaklarının belgelenmesi", "Document the pollution sources"),
        fog: L("Sisli göletteki tuhaf ölçümün açıklanması", "Explain the odd reading at the foggy pond"),
        exit: L("Üst geçitten çıkışa ulaşma", "Cross the footbridge to the exit")
      },
      ada1: [
        L("Burası kampüsün en işlek yolu. Ekranın sol altında artık bir PM2,5 ölçer var.", "This is the busiest road of the campus. A PM2.5 meter now appears at the bottom left of the screen."),
        L("PM2,5, çapı 2,5 mikrometreden küçük toz ve duman parçacıklarıdır. Akciğerlerin derinlerine kadar ulaşabilir.", "PM2.5 are dust and smoke particles smaller than 2.5 micrometers. They can reach deep into the lungs."),
        L("Önce parktaki referans noktası P3'te ölçüm yapınız. Sonra ölçerin yükseldiği yerlerde kirliliğin kaynağını arayınız. Yolun karşısına yalnızca üst geçitten geçilir, yola kesinlikle çıkmayınız.", "First measure at the reference point P3 in the park. Then look for the source of pollution wherever the meter rises. The road is crossed only by the footbridge; never step onto the road.")
      ],
      refRead: L("P3 · Sakin referans. Ölçer burada yaklaşık 10 µg/m³ gösteriyor. Bundan sonra her yeri bu değerle karşılaştırınız: Ölçer artık referansa göre farkı da gösterecek.", "P3 · Quiet reference. The meter shows about 10 µg/m³ here. From now on compare every place with this value: The meter will also show the difference from the reference."),
      needRef: L("Önce parktaki referans noktası P3'te ölçüm yapınız.", "First measure at the reference point P3 in the park."),
      bus: {
        text: L("Durakta motoru çalışır hâlde bekleyen bir otobüs var. Egzoz dumanı durağı dolduruyor. Ne önerirsiniz?", "A bus is waiting at the stop with its engine running, and its exhaust fills the stop. What do you suggest?"),
        opts: [
          { t: L("Durağı kaldırmak", "Removing the stop"), fb: L("Toplu taşıma kampüs için önemlidir. Durağı kaldırmak daha çok özel araç demek olabilir.", "Public transport matters for the campus. Removing the stop may mean more private cars.") },
          { t: L("Bekleyen araçların motorunu kapatmasını isteyen bir uyarı ve denetim", "A sign and checks asking waiting vehicles to switch off their engines"), ok: true, fb: L("Doğru! Rölantide beklemek gereksiz egzoz demektir. Motoru kapatmak durağın havasını hemen iyileştirir.", "Right! Idling means needless exhaust. Switching engines off improves the air at the stop at once.") },
          { t: L("Durağa büyük bir vantilatör koymak", "Putting a large fan at the stop"), fb: L("Vantilatör kirliliği yok etmez, yalnızca başka bir yere taşır.", "A fan does not remove pollution; it only moves it somewhere else.") }
        ]
      },
      smoke: {
        text: L("Fakülte girişinde sigara içiliyor ve duman kapıdan içeri giriyor. Ne önerirsiniz?", "People smoke at the faculty entrance, and the smoke drifts in through the door. What do you suggest?"),
        opts: [
          { t: L("Kapıyı hep açık tutmak", "Keeping the door open all the time"), fb: L("Bu, dumanı binanın içine taşır.", "This carries the smoke into the building.") },
          { t: L("Sigara içme alanını kapılardan ve pencerelerden uzağa taşıyıp girişi dumansız yapmak", "Moving the smoking area away from doors and windows and making the entrance smoke-free"), ok: true, fb: L("Doğru! Girişteki kısa süreli duman bulutları ortalamayı yükseltir. Dumansız giriş herkesin havasını iyileştirir.", "Right! Short smoke plumes at the door raise the average. A smoke-free entrance improves the air for everyone.") },
          { t: L("Ölçümü sigara içilmeyen saatlerde yapmak", "Measuring only when nobody smokes"), fb: L("Bu sorunu çözmez, yalnızca ölçümden saklar.", "This does not solve the problem; it only hides it from the measurement.") }
        ]
      },
      road: {
        text: L("P2 · Trafiğe yakın nokta. Ölçer referansın belirgin biçimde üstünde. NOKTA verisinde Kampüs B'de bu nokta, iki turun ortalamasında referanstan 7,8 µg/m³ yüksekti. Ne önerirsiniz?", "P2 · Point near traffic. The meter is clearly above the reference. In the NOKTA data this point on Campus B was 7.8 µg/m³ above the reference, averaged over two rounds. What do you suggest?"),
        opts: [
          { t: L("Yolun kenarına oturma bankları koymak", "Placing benches along the road"), fb: L("Bu, insanları egzoz kaynağının hemen yanında bekletir.", "This makes people sit right next to the exhaust.") },
          { t: L("Kampüse daha çok otopark açmak", "Opening more car parks on campus"), fb: L("Daha çok otopark daha çok araç trafiği demektir.", "More car parks mean more car traffic.") },
          { t: L("Yaya yolunu yoldan uzaklaştırmak, araya sık bir bitki şeridi kurmak ve kampüs içinde hızı düşürmek", "Moving the footpath away from the road, planting a dense hedge in between and lowering speeds on campus"), ok: true, fb: L("Doğru! Yayaların soluduğu hava, egzoz kaynağından uzaklaştıkça iyileşir. Sık bitki şeritleri de bazı koşullarda yardımcı olur.", "Right! The air people breathe improves with distance from the exhaust, and dense hedges help under some conditions.") }
        ]
      },
      fog: {
        text: L("Gölet kenarında sis var ve ölçer birden yükseldi. Ama burada ne araç ne de duman var. En olası açıklama hangisidir?", "There is fog by the pond, and the meter suddenly jumped. But there are no cars and no smoke here. What is the most likely explanation?"),
        opts: [
          { t: L("Burada gizli bir kirlilik kaynağı vardır.", "There is a hidden source of pollution here."), fb: L("Ortada bir kaynak yok. Ölçerin yükselmesinin nedeni havadaki nem.", "There is no source. The meter rises because of the moisture in the air.") },
          { t: L("Nemli havada partiküller su çekip büyür ve optik sensör onları fazla sayar. Ölçüm nem düzeltmesiyle değerlendirilmelidir.", "In humid air, particles take up water and grow, and the optical sensor counts too many. The reading has to be corrected for humidity."), ok: true, fb: L("Doğru! NOKTA atölyesinde bu etki κ-Köhler düzeltmesiyle giderildi. Ölçer artık nem düzeltmeli değer gösteriyor.", "Right! In the NOKTA workshop this effect was corrected with the κ-Köhler formula. The meter now shows the humidity-corrected value.") },
          { t: L("Sensör kesin bozuktur, bütün veri silinmelidir.", "The sensor is surely broken, and all data should be deleted."), fb: L("Veriyi silmek yerine nedenini anlayıp düzeltmek gerekir.", "Instead of deleting data, find the cause and correct it.") }
        ]
      },
      adaEnd: L("Kaynakları belgelediniz ve gerçekçi önlemler önerdiniz. Unutmayınız: 15 dakikalık bir ölçüm, DSÖ'nün 24 saatlik kılavuz değeriyle doğrudan karşılaştırılamaz. Kapı açıldı; üst geçitten karşıya geçip çıkışa ilerleyiniz.", "You documented the sources and proposed realistic measures. Remember: A 15-minute reading cannot be compared directly with the 24-hour WHO guideline. The gate is open; cross the footbridge and go to the exit."),
      labels: { P3: L("P3 · Referans", "P3 · Reference"), P2: L("P2 · Trafik", "P2 · Traffic"), bus: L("Otobüs durağı", "Bus stop"), door: L("Fakülte girişi", "Faculty entrance"), fog: L("Sisli gölet", "Foggy pond"), bridge: L("Üst geçit", "Footbridge"),
        engineOff: L("Durakta motor kapatılır", "Engines off at the stop"), smokeArea: L("Sigara içme alanı", "Smoking area") }
    },
    {
      id: "waste",
      title: L("Döngüsel Kampüs", "Circular Campus"),
      table: L("Tema: Atık, döngüsel ekonomi ve deniz canlıları", "Theme: Waste, the circular economy and sea life"),
      desk: L("Çalıştay masası: Atık ve döngüsel ekonomi", "Workshop table: Waste and circular economy"),
      intro: L("Rüzgâr çöpleri avlunun her yanına dağıtmış. Yedi atığı bulup doğru kutuya atacak, organik atıkları kompostlayacak ve kompostla büyüyen bahçeden çıkışa tırmanacaksınız.",
        "The wind has scattered rubbish all over the courtyard. You will find seven items, put each into the right bin, compost the organic waste and climb to the exit over the garden that the compost grows."),
      obj: {
        talk: L("Ece ile görüşme", "Talk to Ece"),
        sort: L("Atıkların doğru kutulara atılması", "Sort the waste into the right bins"),
        hier: L("Ece'nin sorusunun cevaplanması", "Answer Ece's question"),
        exit: L("Kompost bahçesinden çıkışa tırmanma", "Climb over the compost garden to the exit")
      },
      ece1: [
        L("Merhaba, ben Ece, kampüsün Sıfır Atık gönüllüsüyüm. Rüzgâr çöpleri her yere dağıtmış.", "Hello, I am Ece, the Zero Waste volunteer of the campus. The wind has scattered rubbish everywhere."),
        L("Her atığı alınız ve doğru kutuya atınız. Bir atığı almak için yanına gidip E tuşuna basınız; kutunun önünde yeniden E tuşuna bastığınızda atık kutuya gider.", "Pick up each item and put it into the right bin. To pick an item up, walk to it and press E; press E again in front of a bin to drop it in."),
        L("Kutuların rengi ve etiketi ipucu verir. Atık pil gibi tehlikeli atıklar ayrı toplanır. Organik atıklar kompost olur, kompost da bahçemizi büyütür.", "The color and label of each bin are clues. Hazardous waste such as batteries is collected separately. Organic waste becomes compost, and compost makes our garden grow.")
      ],
      bins: {
        paper: L("Kâğıt", "Paper"), plastic: L("Plastik", "Plastic"), glass: L("Cam", "Glass"), metal: L("Metal", "Metal"),
        organic: L("Organik", "Organic"), other: L("Diğer", "Other"), battery: L("Atık pil", "Batteries")
      },
      items: {
        paper: L("Gazete", "Newspaper"), plastic: L("Plastik su şişesi", "Plastic water bottle"), glass: L("Cam kavanoz", "Glass jar"),
        metal: L("Alüminyum içecek kutusu", "Aluminium drink can"), organic: L("Muz kabuğu", "Banana peel"), other: L("Yağlı peçete", "Greasy napkin"), battery: L("Atık pil", "Used battery")
      },
      wrongBin: L("Bu kutu {item} için uygun değil. Kutunun rengine ve etiketine bakınız.", "This bin is not right for the {item}. Look at the color and label of the bin."),
      wrongSpecial: {
        battery: L("Pil ağır metal içerebilir. Ne çöpe ne de geri dönüşüm kutusuna atılır; atık pil kutusuna gider.", "A battery can contain heavy metals. It goes neither to the bin nor to recycling but to the battery box."),
        other: L("Yağlı ve ıslak peçete geri dönüştürülemez. Diğer atıklar kutusuna gider.", "A greasy, wet napkin cannot be recycled. It goes to the bin for other waste."),
        organic: L("Muz kabuğu biyobozunur bir atıktır ve kompost olabilir. Kahverengi organik atık kutusuna gider.", "A banana peel is biodegradable and can become compost. It goes to the brown bin for organic waste.")
      },
      rightBin: L("Doğru kutu!", "Right bin!"),
      handsFull: L("Elleriniz dolu. Önce taşıdığınız atığı bir kutuya atınız.", "Your hands are full. First drop the item you carry into a bin."),
      nothing: L("Elinizde atık yok. Önce bir atık alınız.", "You are not carrying anything. Pick up an item first."),
      hierQ: {
        text: L("Kutuların hepsi doğru doldu! Son bir soru: Atık yönetiminde ilk tercih hangisi olmalı?", "All bins are filled correctly! One last question: What should come first in waste management?"),
        opts: [
          { t: L("Geri dönüştürmek", "Recycling"), fb: L("Geri dönüşüm önemlidir ama ilk tercih değildir.", "Recycling matters, but it is not the first choice.") },
          { t: L("Atığı oluşmadan önlemek ve azaltmak", "Preventing and reducing waste"), ok: true, fb: L("Doğru! Sıfır Atık yaklaşımı “azalt, yeniden kullan, geri dönüştür” sırasını izler. En iyi atık hiç oluşmayan atıktır.", "Right! The Zero Waste approach follows “reduce, reuse, recycle”. The best waste is the waste that is never made.") },
          { t: L("Düzenli depolamak", "Landfilling"), fb: L("Depolama en son seçenektir.", "Landfill is the last option.") }
        ]
      },
      eceEnd: L("Kompost bahçesi büyüdü ve yapraklar çıkışa uzanan bir yol oluşturdu. Yapraklardan zıplayarak yukarı tırmanınız!", "The compost garden has grown, and its leaves form a path to the exit. Jump up the leaves!"),
      allSorted: L("Yedi atık da doğru kutuda! Şimdi Ece ile görüşünüz.", "All seven items are in the right bins! Now talk to Ece."),
      labels: { ece: L("Ece", "Ece"), station: L("Atık toplama noktası", "Waste station"), compost: L("Kompost", "Compost") }
    },
    {
      id: "water",
      title: L("Su ve Enerji", "Water and Energy"),
      table: L("Tema: Su, enerji, kuraklık ve gece canlıları", "Theme: Water, energy, drought and night animals"),
      desk: L("Çalıştay masası: Su, kaynak verimliliği ve gençlik katılımı", "Workshop table: Water, resource efficiency and youth participation"),
      intro: L("Kampüste üç musluk damlıyor, yağmur suyu boşa akıyor ve boş sınıflarda ışıklar yanıyor. Muslukları onaracak, yağmur suyunu depoya yönlendirecek ve enerjiyi tasarruf ederek güneş enerjisiyle çalışan çıkış kapısını açacaksınız.",
        "Three taps drip on campus, rainwater runs to waste and lights burn in empty classrooms. You will fix the taps, lead the rainwater into a tank and save energy to open the solar-powered exit gate."),
      obj: {
        talk: L("Mert ile görüşme", "Talk to Mert"),
        taps: L("Damlayan muslukların onarılması", "Fix the dripping taps"),
        pipes: L("Yağmur suyunun depoya yönlendirilmesi", "Lead the rainwater into the tank"),
        irrig: L("Sulama zamanının seçilmesi", "Choose when to water"),
        energy: L("Enerji panelinde gereksiz ışıkların kapatılması", "Switch off needless lights at the energy panel"),
        exit: L("Güneş enerjili kapıdan çıkış", "Leave through the solar gate")
      },
      mert1: [
        L("Selam, ben Mert, kampüsün su ve enerji ekibindeyim.", "Hi, I am Mert from the water and energy team of the campus."),
        L("Üç musluk damlıyor: biri bahçede, biri binanın balkonunda, biri de çatıda. Onları onarınız. Balkona ve çatıya platformlardan zıplayarak çıkabilirsiniz.", "Three taps are dripping: one in the garden, one on the balcony of the building and one on the roof. Fix them. You can reach the balcony and the roof by jumping along the platforms."),
        L("Sonra yağmur deposundaki boruları bağlayınız ve binanın girişindeki enerji panelinde gereksiz ışıkları kapatınız. Çıkış kapısı güneş enerjisiyle çalışıyor; enerji tasarrufu yapılınca açılacak.", "Then connect the pipes at the rain tank and switch off needless lights at the energy panel by the entrance. The exit gate runs on solar power and opens once energy is saved.")
      ],
      tapToast: L("Musluk onarıldı.", "Tap fixed."),
      tapFixed: L("Musluk onarıldı. Damlayan bir musluk küçük görünür, ama gün boyu durmadan su kaybettirir.", "Tap fixed. A dripping tap looks small, but it loses water all day long."),
      pipe: {
        title: L("Yağmur suyu boruları", "Rainwater pipes"),
        intro: L("Yağmur suyunu sol üstteki çatı oluğundan sağ alttaki bahçe deposuna ulaştırınız. Boru parçalarına dokunarak döndürünüz. Su, bağlı borular boyunca mavi renkte ilerler.", "Lead the rainwater from the roof gutter at the top left to the garden tank at the bottom right. Tap the pipe pieces to turn them. Water flows in blue along the connected pipes."),
        win: L("Su depoya ulaştı! Yağmur suyu artık bahçeyi sulayacak.", "The water reaches the tank! Rainwater will now water the garden."),
        gutter: L("Oluk", "Gutter"), tank: L("Depo", "Tank")
      },
      irrigQ: {
        text: L("Depo doluyor. Bu suyla bahçeyi ne zaman sulamalıyız?", "The tank is filling. When should we water the garden with it?"),
        opts: [
          { t: L("Öğle sıcağında", "In the midday heat"), fb: L("Öğle sıcağında suyun büyük kısmı buharlaşır.", "In the midday heat much of the water evaporates.") },
          { t: L("Sabah erken ya da akşam serinliğinde", "Early in the morning or in the cool of the evening"), ok: true, fb: L("Doğru! Serin saatlerde buharlaşma azdır ve su bitkilere ulaşır.", "Right! Evaporation is low in the cool hours, and the water reaches the plants.") },
          { t: L("Rüzgârlı bir öğleden sonra", "On a windy afternoon"), fb: L("Rüzgâr hem buharlaşmayı artırır hem de suyu savurur.", "Wind both increases evaporation and blows the water away.") }
        ]
      },
      energy: {
        title: L("Enerji paneli", "Energy panel"),
        intro: L("Dört sınıfın ışıkları açık. Ders programına göre şu anda boş olan sınıfları seçip ışıklarını kapatınız.", "The lights of four classrooms are on. Use the timetable to choose the classrooms that are empty right now and switch their lights off."),
        rooms: [
          { t: L("Z-01 · Ders var, 32 öğrenci", "G-01 · Class in session, 32 students"), off: false },
          { t: L("Z-02 · Boş, sonraki ders 14:00'te", "G-02 · Empty, next class at 14:00"), off: true },
          { t: L("1-01 · Boş, bugün ders yok", "1-01 · Empty, no classes today"), off: true },
          { t: L("1-02 · Laboratuvar dersi var", "1-02 · Lab class in session"), off: false }
        ],
        fbWrong: L("Seçiminizi gözden geçiriniz: Yalnızca boş sınıfların ışıkları kapatılmalı, ders yapılan sınıflar aydınlık kalmalı.", "Check your choice again: Only the lights of empty classrooms should be switched off, and rooms with classes stay lit."),
        ledQ: {
          text: L("Boş sınıfların ışıkları kapandı. Ders yapılan sınıflarda hangi lamba aynı ışığı daha az enerjiyle verir?", "The empty rooms are dark now. Which lamp gives the same light with less energy in the rooms with classes?"),
          opts: [
            { t: L("Akkor ampul", "Incandescent bulb"), fb: L("Akkor ampul enerjinin çoğunu ısıya çevirir.", "An incandescent bulb turns most of its energy into heat.") },
            { t: L("LED", "LED"), ok: true, fb: L("Doğru! LED aynı ışığı çok daha az elektrikle verir. Tasarruf edilen enerjiyle güneş enerjili kapı açıldı.", "Right! An LED gives the same light with much less electricity. With the energy saved, the solar gate is open.") },
            { t: L("Halojen lamba", "Halogen lamp"), fb: L("Halojen lamba da enerjinin büyük kısmını ısıya çevirir.", "A halogen lamp also turns much of its energy into heat.") }
          ]
        }
      },
      youthQ: {
        text: L("Son bir soru: Gençler kampüste su ve enerji için en çok ne yapabilir?", "One last question: What can young people do most for water and energy on campus?"),
        opts: [
          { t: L("Sorunun başkaları tarafından çözülmesini beklemek", "Waiting for others to solve the problem"), fb: L("Beklemek değişim getirmez.", "Waiting brings no change.") },
          { t: L("Ölçüm yapıp sonuçları paylaşmak ve veriye dayanan bir öneriyle yönetime gitmek", "Measuring, sharing the results and taking a data-based proposal to the administration"), ok: true, fb: L("Doğru! Veriye dayanan bir öneri, yönetimin harekete geçmesini kolaylaştırır.", "Right! A data-based proposal makes it easier for the administration to act.") },
          { t: L("Yalnızca sosyal medyada şikâyet etmek", "Only complaining on social media"), fb: L("Şikâyet farkındalık yaratabilir, ama çözüm için veri ve öneri gerekir.", "Complaints can raise awareness, but solutions need data and a proposal.") }
        ]
      },
      labels: { mert: L("Mert", "Mert"), tap: L("Damlayan musluk", "Dripping tap"), tank: L("Yağmur deposu", "Rain tank"), panel: L("Enerji paneli", "Energy panel"), gate: L("Güneş enerjili kapı", "Solar gate") }
    },
    {
      id: "lab",
      title: L("NOKTA Laboratuvarı", "NOKTA Lab"),
      table: L("Tema: Veriden aksiyona, iklim ve biyoçeşitlilik", "Theme: From data to action, climate and biodiversity"),
      intro: L("Topladığınız veriler laboratuvarda çalıştaya hazırlanıyor. Hatalı ölçümleri tanıyacak, bir YZ asistanının yazdığı raporu denetleyecek ve kürsüde kendi çözüm kartınızı sunacaksınız.",
        "Your data are prepared for the workshop in the lab. You will recognize faulty readings, check a report written by an AI assistant and present your own solution card at the podium."),
      obj: {
        talk: L("Ada ile görüşme", "Talk to Ada"),
        doctor: L("Veri doktoru: Hatalı ölçümlerin tanınması", "Data doctor: Recognize faulty readings"),
        report: L("YZ raporundaki hataların bulunması", "Find the errors in the AI report"),
        card: L("Çözüm kartının hazırlanması", "Prepare the solution card"),
        podium: L("Kürsüde sunum", "Present at the podium")
      },
      ada1: [
        L("Son durak NOKTA Laboratuvarı. Topladığınız veriler burada çalıştaya hazırlanıyor.", "The last stop is the NOKTA Lab. Your data are prepared here for the workshop."),
        L("Önce veri doktoruna gidiniz ve hatalı ölçümleri tanıyınız. Sonra YZ asistanının yazdığı raporu denetleyiniz. İstasyonlar platformların üstünde, zıplayarak ulaşabilirsiniz.", "First go to the data doctor and recognize the faulty readings. Then check the report written by the AI assistant. The stations stand on platforms that you reach by jumping."),
        L("En son çözüm kartınızı hazırlayıp kürsüde sunacaksınız. Haydi!", "Finally you will prepare your solution card and present it at the podium. Let us go!")
      ],
      doctor: {
        title: L("Veri doktoru", "Data doctor"),
        intro: L("Grafik, bir ziyaretin 10 saniyelik PM2,5 ölçümlerini gösteriyor. İşaretli dört bölümün her biri için hatanın türünü seçiniz.", "The chart shows the 10-second PM2.5 readings of one visit. Choose the kind of problem for each of the four marked parts."),
        kinds: [L("Isınma süresi", "Warm-up time"), L("Tek kanallı sıçrama", "Single-channel spike"), L("Donmuş sensör", "Frozen sensor"), L("Kayıt boşluğu", "Recording gap")],
        hint: L("İpucu: Isınma ziyaretin en başındadır. Donmuş sensör uzun süre aynı değeri yazar. Kayıt boşluğunda hiç nokta yoktur.", "Hint: Warm-up comes at the very start of a visit. A frozen sensor writes the same value for a long time. A gap has no points at all."),
        wrong: L("Bazı eşleştirmeler yanlış. İpucunu okuyup yeniden deneyiniz.", "Some matches are wrong. Read the hint and try again."),
        q: {
          text: L("Eşleştirmeler doğru! Peki kayıt boşluğundaki dakikalar ortalamaya nasıl girmelidir?", "The matches are right! So how should the minutes of the gap enter the mean?"),
          opts: [
            { t: L("Sıfır olarak", "As zero"), fb: L("Sıfır yazmak ortalamayı yapay olarak düşürür.", "Writing zero pulls the mean down artificially.") },
            { t: L("Eksik değer olarak, yani hiç girmemeli; boşluk raporda belirtilmeli", "As missing values, so not at all; the gap is reported"), ok: true, fb: L("Doğru! NOKTA atölyesinde altı boş ölçüm sıfır yazılınca ortalama sıcaklık 10,37 °C'den 7,54 °C'ye düşmüştü.", "Right! In the NOKTA workshop, six empty readings written as zero dropped the mean temperature from 10.37 °C to 7.54 °C.") },
            { t: L("Bir önceki değerle doldurularak", "By repeating the previous value"), fb: L("Bu, ölçülmemiş bir değeri ölçülmüş gibi gösterir.", "This shows an unmeasured value as if it had been measured.") }
          ]
        }
      },
      report: {
        title: L("YZ asistanının raporu", "The report of the AI assistant"),
        intro: L("YZ asistanından Kampüs B'nin sonuçlarını özetlemesi istendi. Doğru olmayan ya da veriyle desteklenmeyen cümleleri işaretleyiniz, sonra Kontrol düğmesine basınız. Olgu tablosu cümlelerin hemen üstündedir.", "An AI assistant was asked to summarize the results of Campus B. Mark the sentences that are wrong or not supported by the data, then press Check. The fact table is just above the sentences."),
        facts: L("Olgu tablosu, Kampüs B, PM2,5 (iki tur ortalaması): Trafik 21,7 µg/m³ (referanstan +7,8) · Yoğun giriş 17,8 (+3,8) · Referans 13,9 · Yeşil alan 11,0 (−3,0)", "Fact table, Campus B, PM2.5 (two-round mean): Traffic 21.7 µg/m³ (+7.8 vs reference) · Busy entrance 17.8 (+3.8) · Reference 13.9 · Green area 11.0 (−3.0)"),
        sents: [
          { t: L("Trafiğe yakın noktada PM2,5, iki turun ortalamasında referans noktasından 7,8 µg/m³ yüksekti.", "At the point near traffic, PM2.5 was 7.8 µg/m³ above the reference point, averaged over two rounds."), bad: false, why: L("Doğru: Olgu tablosundaki değerle aynıdır.", "True: It matches the fact table.") },
          { t: L("Yeşil alan, kampüsteki partiküllerin üçte birini temizlemektedir.", "The green area cleans one third of the particles on campus."), bad: true, why: L("Uydurma: Bu oran veride yok ve saha ölçümleri böyle bir neden-sonuç kuramaz.", "Invented: This share is not in the data, and field readings cannot establish such a cause.") },
          { t: L("Yolun yanındaki PM2,5, DSÖ'nün 15 µg/m³'lük 24 saatlik kılavuz değerini aştığı için orada hava sağlıksızdır.", "Next to the road PM2.5 exceeds the WHO 24-hour guideline of 15 µg/m³, so the air there is unhealthy."), bad: true, why: L("Hatalı karşılaştırma: Kısa ziyaret ölçümleri 24 saatlik kılavuz değeriyle doğrudan karşılaştırılamaz.", "Wrong comparison: Short visit readings cannot be compared directly with a 24-hour guideline.") },
          { t: L("Yeşil alan, referans noktasından yaklaşık 3,0 µg/m³ daha düşük PM2,5 gösterdi.", "The green area showed about 3.0 µg/m³ less PM2.5 than the reference point."), bad: false, why: L("Doğru: Olgu tablosunda −3,0 µg/m³ olarak yer alır.", "True: The fact table gives −3.0 µg/m³.") },
          { t: L("Bu sonuçlara göre Kampüs B ülkedeki en kirli kampüstür.", "These results show that Campus B is the most polluted campus in the country."), bad: true, why: L("Desteklenmeyen genelleme: Üç kampüslük sentetik bir veriyle ülke sıralaması yapılamaz.", "Unsupported generalization: Three synthetic campuses cannot rank a country.") },
          { t: L("Bakanlığın 2024 raporuna göre kampüslerdeki PM2,5'in ana kaynağı yollardır.", "According to a 2024 ministry report, roads are the main source of PM2.5 on campuses."), bad: true, why: L("Uydurma kaynak: Böyle bir rapor gösterilmedi. YZ var olmayan kaynaklar uydurabilir.", "Invented source: No such report was shown. AI can invent sources that do not exist.") }
        ],
        wrong: L("Henüz değil: {miss} hatalı cümle işaretlenmedi, {extra} doğru cümle yanlışlıkla işaretlendi.", "Not yet: {miss} wrong sentence(s) not marked, {extra} true sentence(s) marked by mistake."),
        win: L("Hepsini buldunuz! YZ asistanı akıcı yazar, ama her sayı ve kaynak olgu tablosuyla denetlenmelidir.", "You found them all! An AI assistant writes fluently, but every number and source must be checked against the fact table.")
      },
      card: {
        title: L("Çözüm kartı", "Solution card"),
        intro: L("Kartınızı adım adım hazırlayınız. Her adımda bir seçenek işaretleyiniz.", "Build your card step by step. Choose one option in each step."),
        steps: [
          { k: "table", label: L("Çalıştay masası", "Workshop table"), opts: [
            { t: L("Mikroiklim ve yeşil kampüs", "Microclimate and green campus"), ok: true },
            { t: L("Atık ve döngüsel ekonomi", "Waste and circular economy"), ok: true },
            { t: L("Su, kaynak verimliliği ve gençlik katılımı", "Water, resource efficiency and youth participation"), ok: true } ] },
          { k: "problem", label: L("Sorun", "Problem"), byTable: [
            [ { t: L("Güneşli meydan, referans noktasından 3,5 °C daha sıcak ve oturanlar gölgesiz kalıyor.", "The sunny square is 3.5 °C warmer than the reference point, and people sit there without shade."), ok: true },
              { t: L("Kampüs genel olarak kötü durumda.", "The campus is in bad shape in general."), fb: VAGUE } ],
            [ { t: L("Atıklar karışık atılıyor; organik atık ve atık piller ayrı toplanmıyor.", "Waste is thrown away mixed; organic waste and batteries are not collected separately."), ok: true },
              { t: L("Kampüs çok kirli.", "The campus is very dirty."), fb: VAGUE } ],
            [ { t: L("Musluklar damlıyor, yağmur suyu boşa akıyor ve boş sınıflarda ışıklar açık kalıyor.", "Taps drip, rainwater runs to waste and lights stay on in empty classrooms."), ok: true },
              { t: L("Su ve enerji biraz israf ediliyor olabilir.", "Some water and energy may be wasted."), fb: VAGUE } ] ] },
          { k: "evidence", label: L("Dayanak", "Evidence"), byTable: [
            [ { t: L("NOKTA verisi: Kampüs A'da güneşli meydan +3,5 °C, yeşil alan −1,1 °C (iki tur ortalaması, referansa göre).", "NOKTA data: On Campus A the sunny square is +3.5 °C and the green area −1.1 °C (two-round mean, vs reference)."), ok: true },
              { t: L("Bence meydan çok sıcak.", "I think the square is very hot."), fb: L("Bu bir görüş, ölçülmüş bir bulgu değil.", "This is an opinion, not a measured finding.") } ],
            [ { t: L("Saha sayımı: Toplanan yedi atığın her biri farklı bir kutuya aitti ve organik atık kompost bahçesini büyüttü.", "Field count: Each of the seven items collected belonged to a different bin, and the organic waste grew the compost garden."), ok: true },
              { t: L("Herkes geri dönüşümün önemli olduğunu söylüyor.", "Everyone says recycling matters."), fb: L("Bu bir görüş, ölçülmüş bir bulgu değil.", "This is an opinion, not a measured finding.") } ],
            [ { t: L("Saha gözlemi: Üç musluk damlıyordu ve dört sınıfın ikisi boşken ışıkları açıktı.", "Field observation: Three taps were dripping, and two of four classrooms were empty with their lights on."), ok: true },
              { t: L("Bu konu sosyal medyada çok konuşuluyor.", "This topic is much discussed on social media."), fb: L("Beğeni ve konuşulma sayısı bir dayanak değildir.", "Likes and mentions are not evidence.") } ] ] },
          { k: "solution", label: L("Çözüm", "Solution"), byTable: [
            [ { t: L("Meydana gölge ağaçları dikmek, oturma alanına gölgelik kurmak ve zemini açık renkli malzemeyle yenilemek", "Planting shade trees on the square, adding a canopy over the seats and repaving with light-colored material"), ok: true },
              { t: L("Meydanı koyu asfaltla yenilemek", "Resurfacing the square with dark asphalt"), fb: L("Koyu yüzey meydanı daha da ısıtır.", "A dark surface heats the square even more.") } ],
            [ { t: L("Her binaya renk kodlu kutular, bir atık pil kutusu ve bir kompost noktası kurmak", "Placing color-coded bins, a battery box and a compost point at every building"), ok: true },
              { t: L("Bütün atıkları tek bir büyük konteynerde toplamak", "Collecting all waste in one big container"), fb: L("Karışık toplama geri kazanımı zorlaştırır.", "Mixed collection makes recovery harder.") } ],
            [ { t: L("Arızaları bildiren bir hat kurmak, yağmur suyu deposu ve hareket sensörlü LED aydınlatma", "A line to report faults, a rainwater tank and LED lighting with motion sensors"), ok: true },
              { t: L("Su ve elektrik kullanımını hiç izlememek", "Never monitoring water and power use"), fb: L("İzlenmeyen kaynak tasarruf edilemez.", "What is not monitored cannot be saved.") } ] ] },
          { k: "feasibility", label: L("Uygulanabilirlik", "Feasibility"), opts: [
            { t: L("Kim, ne zaman ve hangi maliyetle yapacağı belli: Yapı işleri, bir dönem içinde, mevcut bütçeyle", "Who, when and at what cost are clear: The facilities office, within one term, with the existing budget"), ok: true },
            { t: L("Bir gün biri yapar.", "Someone will do it one day."), fb: L("Sorumlu, takvim ve maliyet belli değilse öneri uygulanamaz.", "Without an owner, a schedule and a cost, a proposal cannot be put into practice.") } ] },
          { k: "youth", label: L("Gençlerin rolü", "Role of young people"), opts: [
            { t: L("NOKTA ekibi her dönem ölçümü tekrarlar ve sonuçları kampüsle paylaşır.", "The NOKTA team repeats the measurements every term and shares the results with the campus."), ok: true },
            { t: L("Gençlerin yapabileceği bir şey yok.", "There is nothing young people can do."), fb: L("Öğrenciler ölçerek, paylaşarak ve öneri götürerek değişimi başlatabilir.", "Students can start change by measuring, sharing and proposing.") } ] }
        ],
        done: L("Çözüm kartınız hazır! Şimdi kürsüye çıkıp sununuz.", "Your solution card is ready! Now go up to the podium and present it.")
      },
      final: [
        L("Tebrikler! Çözüm kartınız, NOKTA Ulusal Çevre Çalıştayı'ndaki tematik masalara götürülmeye hazır.", "Congratulations! Your solution card is ready to be taken to the thematic tables of the NOKTA National Environment Workshop."),
        L("Kampüsteki küçük adımlar büyük bir resmin parçası. BM İklim Değişikliği Konferansı COP31, 9-20 Kasım 2026'da Antalya'da yapıldı. Ülkeler burada iklim eylemlerini görüştü.", "Small steps on campus are part of a bigger picture. The UN Climate Change Conference COP31 took place in Antalya from 9 to 20 November 2026, where countries discussed their climate action."),
        L("WMO'ya göre 2024, sanayi öncesine göre yaklaşık 1,55 °C ile kayıtlardaki en sıcak yıl oldu. Paris Anlaşması'nın 1,5 °C hedefi onlarca yıllık ortalamalarla değerlendirilir; her onda bir derece önemlidir.", "According to the WMO, 2024 was the warmest year on record at about 1.55 °C above pre-industrial levels. The 1.5 °C goal of the Paris Agreement is judged by averages over decades, and every tenth of a degree matters."),
        L("Şimdi oyunun başındaki soruları yeniden cevaplayalım ve neler öğrendiğinizi görelim.", "Now let us answer the questions from the start again and see what you have learned.")
      ],
      robotHi: L("Merhaba! Kampüs B'nin sonuçlarını özetleyen bir rapor yazdım. Bazı cümlelerim hatalı olabilir; lütfen her cümleyi olgu tablosuyla karşılaştırınız.", "Hello! I wrote a report that summarizes the results of Campus B. Some of my sentences may be wrong; please compare each sentence with the fact table."),
      screens: {
        heat: L("NOKTA · Kampüs A · Referansa göre sıcaklık farkı (iki tur ortalaması)", "NOKTA · Campus A · Temperature difference from the reference (two-round mean)"),
        traffic: L("P2 · Trafik", "P2 · Traffic"), crowded: L("P5 · Yoğun giriş", "P5 · Busy entrance"),
        pm: L("Kampüs B · PM2,5 (µg/m³)", "Campus B · PM2.5 (µg/m³)"),
        rows: [L("Trafik", "Traffic"), L("Yoğun giriş", "Busy entrance"), L("Referans", "Reference"), L("Yeşil alan", "Green area")]
      },
      labels: { ada: L("Ada", "Ada"), doctor: L("Veri doktoru", "Data doctor"), robot: L("YZ asistanı", "AI assistant"), card: L("Çözüm kartı", "Solution card"), podium: L("Kürsü", "Podium") }
    }
  ];

  levels.forEach(function (lv, i) {
    lv.lost = LOST[i];
    Object.keys(LOST[i]).forEach(function (id) { var c = LOST[i][id]; cards["c_" + id] = { o: c.o, title: c.title, text: c.text, src: GEN }; });
  });

  var names = { ada: L("Ada · NOKTA saha koordinatörü", "Ada · NOKTA field coordinator"), ece: L("Ece · Sıfır Atık gönüllüsü", "Ece · Zero Waste volunteer"), mert: L("Mert · Su ve enerji ekibi", "Mert · Water and energy team"), robot: L("YZ asistanı", "AI assistant"), station: L("NOKTA istasyonu", "NOKTA station"), you: L("Siz", "You") };

  window.GAME_DATA = { ui: ui, outcomes: outcomes, cards: cards, test: test, levels: levels, names: names };
})();
