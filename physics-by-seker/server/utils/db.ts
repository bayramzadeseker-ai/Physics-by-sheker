import fs from 'fs';
import path from 'path';

// Define the root workspace data directory
const DATA_DIR = path.join(process.cwd(), 'db', 'data');

// Ensure database directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Database file paths
const FILE_PATHS: Record<string, string> = {
  users: path.join(DATA_DIR, 'users.json'),
  topics: path.join(DATA_DIR, 'topics.json'),
  questions: path.join(DATA_DIR, 'questions.json'),
  results: path.join(DATA_DIR, 'results.json'),
  examConfig: path.join(DATA_DIR, 'exam_config.json')
};

// Seed Data
const DEFAULT_TOPICS = [
  {
    id: "kinematika",
    title: "Kinematika",
    description: "Mexaniki hərəkət, sürət, təcil və trayektoriya anlayışları.",
    content: `
### Mexaniki Hərəkət və onun təsviri

Mexaniki hərəkət zaman keçdikcə cismin fəzada digər cisimlərə nəzərən vəziyyətinin dəyişməsidir. Hərəkəti öyrənilən cismin ölçüləri verilmiş şəraitdə nəzərə alınmaya biləcəksə, belə cisim **maddi nöqtə** adlanır.

#### 1. Düzxətli Bərabərsürətli Hərəkət
Cisim bərabər zaman fasilələrində eyni yerdəyişmələr edirsə, onun hərəkəti bərabərsürətli hərəkət adlanır.
Sürət vahid zamandakı yerdəyişməyə bərabərdir:

$$v = \\frac{s}{t}$$

Burada:
* $s$ — yerdəyişmə (metr, $\\text{m}$)
* $t$ — zaman (saniyə, $\\text{s}$)
* $v$ — sürət (metr/saniyə, $\\text{m/s}$)

#### 2. Düzxətli Bərabərtəcilli Hərəkət
Zaman keçdikcə sürəti eyni sürətlə dəyişən (artan və ya azalan) hərəkətə bərabərtəcilli hərəkət deyilir.
Təcil sürət dəyişməsinin bu dəyişmənin baş verdiyi zaman fasiləsinə nisbətinə bərabərdir:

$$a = \\frac{v - v_0}{t}$$

Burada:
* $v_0$ — başlanğıc sürət ($\\text{m/s}$)
* $v$ — son sürət ($\\text{m/s}$)
* $a$ — təcil ($\\text{m/s}^2$)

Bərabərtəcilli hərəkətdə yerdəyişmə düsturu:

$$s = v_0 t + \\frac{at^2}{2}$$

#### 3. Sərbəstdüşmə
Havanın müqaviməti nəzərə alınmadıqda cismin yalnız ağırlıq qüvvəsinin təsiri altında hərəkəti **sərbəstdüşmə** adlanır. Bu zaman cisim $g \\approx 9.8 \\text{ m/s}^2$ (adətən məsələlərdə $10 \\text{ m/s}^2$ götürülür) təcillə bərabəryeyinləşən hərəkət edir:

$$v = gt$$
$$h = \\frac{gt^2}{2}$$
    `,
    examples: [
      {
        question: "Sükunət vəziyyətindən $a = 3 \\text{ m/s}^2$ təcillə hərəkətə başlayan avtomobilin $4 \\text{ s}$ sonundakı sürətini və getdiyi yolu tapın.",
        solution: "Başlanğıc sürət $v_0 = 0$. \nSürət: $v = v_0 + at = 0 + 3 \\times 4 = 12 \\text{ m/s}$.\nYol: $s = v_0 t + \\frac{at^2}{2} = 0 + \\frac{3 \\times 4^2}{2} = \\frac{3 \\times 16}{2} = 24 \\text{ m}$."
      },
      {
        question: "Müəyyən yüksəklikdən sərbəst buraxılan daş $3 \\text{ s}$ sonra yerə çatır. Daşın düşdüyü hündürlüyü tapın ($g = 10 \\text{ m/s}^2$).",
        solution: "Sərbəstdüşmədə hündürlük düsturu: $h = \\frac{gt^2}{2}$.\nQiymətləri yerinə yazaq: $h = \\frac{10 \\times 3^2}{2} = \\frac{10 \\times 9}{2} = 45 \\text{ m}$."
      }
    ]
  },
  {
    id: "dinamika",
    title: "Dinamika və Nyuton Qanunları",
    description: "Hərəkətin səbəbləri, qüvvələr, Nyuton qanunları və sürtünmə.",
    content: `
### Dinamika və Nyutonun Qanunları

Dinamika mexanikanın hərəkətin yaranma səbəblərini (cisimlərin qarşılıqlı təsirini) öyrənən bölməsidir. Qarşılıqlı təsirin kəmiyyət xarakteristikası **qüvvə** ($\\vec{F}$), cismin ətalətlilik ölçüsü isə **kütlə** ($m$) adlanır.

#### Nyutonun Qanunları

1. **Nyutonun I Qanunu (Ətalət Qanunu):**
   Cismə digər cisimlər təsir etmirsə və ya bu təsirlər bir-birini kompensasiya edirsə, cisim öz sükunət və ya düzxətli bərabərsürətli hərəkət vəziyyətini saxlayır.

2. **Nyutonun II Qanunu:**
   Cismə təsir edən qüvvələrin əvəzləyicisi cismin kütləsi ilə onun aldığı təcilinin hasilinə bərabərdir:

$$\\vec{F} = m\\vec{a}$$

3. **Nyutonun III Qanunu:**
   Cisimlər bir-birinə modula bərabər, istiqamətcə əks olan qüvvələrlə təsir edir:

$$\\vec{F}_{12} = -\\vec{F}_{21}$$

#### Təbiətdəki Qüvvələr

* **Ağırlıq qüvvəsi:** Cismin Yer tərəfindən cəzb olunduğu qüvvə. $F_a = mg$.
* **Elastiklik qüvvəsi:** Cismin deformasiyası zamanı yaranan və onun ilkin ölçülərini bərpa etməyə çalışan qüvvə (Huk qanunu):

$$F_{el} = -kx$$

* **Sürtünmə qüvvəsi:** Cismin digər cismin səthi üzrə hərəkəti zamanı toxunan səthlər arasında yaranan və hərəkətin əksinə yönələn qüvvə:

$$F_{sür} = \\mu N$$
    `,
    examples: [
      {
        question: "Kütləsi $4 \\text{ kq}$ olan cismə $12 \\text{ N}$ əvəzləyici qüvvə təsir edir. Cismin təcilini tapın.",
        solution: "Nyutonun ikinci qanununa görə: $F = ma \\Rightarrow a = \\frac{F}{m}$.\nQiymətləri yazaq: $a = \\frac{12 \\text{ N}}{4 \\text{ kq}} = 3 \\text{ m/s}^2$."
      },
      {
        question: "Sərtliyi $200 \\text{ N/m}$ olan yay $5 \\text{ sm}$ uzadıldıqda yaranan elastiklik qüvvəsini hesablayın.",
        solution: "Deformasiyanı metrə çevirək: $x = 5 \\text{ sm} = 0.05 \\text{ m}$.\nHuk qanununa görə qüvvənin modulu: $F = kx$.\n$F = 200 \\times 0.05 = 10 \\text{ N}$."
      }
    ]
  },
  {
    id: "elektrik",
    title: "Sabit Elektrik Cərəyanı",
    description: "Elektrik cərəyanı, Om qanunu, gərginlik, müqavimət və dövrə birləşmələri.",
    content: `
### Sabit Elektrik Cərəyanı

Yüklü hissəciklərin nizamlı (istiqamətlənmiş) hərəkəti **elektrik cərəyanı** adlanır. Cərəyanın mövcud olması üçün sərbəst yüklər, elektrik sahəsi və qapalı dövrə olmalıdır.

#### Əsas Kəmiyyətlər

1. **Cərəyan şiddəti ($I$):**
   Naqilin en kəsiyindən vahid zamanda keçən yükün miqdarıdır. Vahidi Amperdir ($\\text{A}$).

$$I = \\frac{q}{t}$$

2. **Elektrik gərginliyi ($U$):**
   Elektrik sahəsinin yükü yerləşdirmək üçün gördüyü işin bu yükün miqdarına nisbətidir. Vahidi Voltdur ($\\text{V}$).

$$U = \\frac{A}{q}$$

3. **Müqavimət ($R$):**
   Naqilin cərəyana göstərdiyi maneədir. Vahidi Omdur ($\\Omega$). Naqilin müqaviməti onun materialından ($\\rho$), uzunluğundan ($l$) və en kəsiyinin sahəsindən ($S$) asılıdır:

$$R = \\rho \\frac{l}{S}$$

#### Dövrə hissəsi üçün Om qanunu
Cərəyan şiddəti gərginliklə düz, müqavimətlə tərs mütənasibdir:

$$I = \\frac{U}{R}$$

#### Rezistorların Birləşdirilməsi

* **Ardıcıl birləşmə:** Cərəyan şiddəti eynidir ($I = I_1 = I_2$). Ümumi müqavimət toplanır:

$$R_{\\ddot{u}m} = R_1 + R_2$$

* **Paralel birləşmə:** Gərginlik eynidir ($U = U_1 = U_2$). Ümumi müqavimətin tərsi toplanır:

$$\\frac{1}{R_{\\ddot{u}m}} = \\frac{1}{R_1} + \\frac{1}{R_2} \\Rightarrow R_{\\ddot{u}m} = \\frac{R_1 R_2}{R_1 + R_2}$$
    `,
    examples: [
      {
        question: "Müqaviməti $10 \\ \\Omega$ olan rezistordan keçən cərəyan şiddəti $2 \\text{ A}$-dir. Rezistorun uclarındakı gərginliyi tapın.",
        solution: "Om qanununa görə: $I = \\frac{U}{R} \\Rightarrow U = I \\times R$.\n$U = 2 \\text{ A} \\times 10 \\ \\Omega = 20 \\text{ V}$."
      },
      {
        question: "Müqavimətləri $12 \\ \\Omega$ və $4 \\ \\Omega$ olan iki naqil paralel qoşulmuşdur. Dövrənin ümumi müqavimətini tapın.",
        solution: "Paralel birləşmə üçün: $R_{\\ddot{u}m} = \\frac{R_1 R_2}{R_1 + R_2}$.\n$R_{\\ddot{u}m} = \\frac{12 \\times 4}{12 + 4} = \\frac{48}{16} = 3 \\ \\Omega$."
      }
    ]
  }
];

const DEFAULT_QUESTIONS = [
  // Kinematika
  {
    id: "q_k1",
    topicId: "kinematika",
    text: "Düzxətli bərabərsürətli hərəkətdə sürətin düsturu hansıdır?",
    options: ["v = s / t", "v = s * t", "v = a * t", "v = gt^2 / 2"],
    correctIndex: 0,
    explanation: "Düzxətli bərabərsürətli hərəkətdə sürət vahid zamandakı yerdəyişməyə bərabərdir: $v = s / t$."
  },
  {
    id: "q_k2",
    topicId: "kinematika",
    text: "Düzxətli bərabərsürətli hərəkətdə cismin təcili nəyə bərabərdir?",
    options: ["Sıfıra", "Konstant böyük qiymətə", "Cazibə təcilinə", "Sürətin kvadratına"],
    correctIndex: 0,
    explanation: "Bərabərsürətli hərəkətdə sürət dəyişmədiyi üçün ($v = const$), təcil sıfıra bərabərdir ($a = 0$)."
  },
  {
    id: "q_k3",
    topicId: "kinematika",
    text: "$v_0 = 10\\text{ m/s}$ başlanğıc sürətlə hərəkət edən cisim $a = 2\\text{ m/s}^2$ təcillə bərabəryeyinləşən hərəkət edir. $5\\text{ s}$ sonra onun sürəti nə qədər olar?",
    options: ["10 m/s", "15 m/s", "20 m/s", "25 m/s"],
    correctIndex: 2,
    explanation: "Bərabəryeyinləşən hərəkətdə sürət düsturu: $v = v_0 + at$. Yerində yazaq: $v = 10 + 2 \\times 5 = 20 \\text{ m/s}$."
  },
  {
    id: "q_k4",
    topicId: "kinematika",
    text: "Sərbəstdüşən cisim $3\\text{ s}$ ərzində neçə metr yol qət edər? ($g = 10\\text{ m/s}^2$)",
    options: ["15 m", "30 m", "45 m", "90 m"],
    correctIndex: 2,
    explanation: "Sərbəstdüşmədə gedilən yol: $h = gt^2 / 2$. Qiymətləri yazaq: $h = 10 \\times 3^2 / 2 = 5 \\times 9 = 45 \\text{ m}$."
  },
  {
    id: "q_k5",
    topicId: "kinematika",
    text: "Hərəkət trayektoriyasının başlanğıc və son nöqtələrini birləşdirən istiqamətlənmiş düz xətt parçası necə adlanır?",
    options: ["Yol", "Yerdəyişmə", "Trayektoriya", "Koordinat"],
    correctIndex: 1,
    explanation: "Hərəkət trayektoriyasının başlanğıc və son nöqtələrini birləşdirən yönəlmiş düz xətt parçasına yerdəyişmə deyilir. Yerdəyişmə vektorial kəmiyyətdir."
  },
  // Dinamika
  {
    id: "q_d1",
    topicId: "dinamika",
    text: "Nyutonun ikinci qanununun riyazi ifadəsi hansıdır?",
    options: ["F = m * a", "F = k * x", "F = \\mu * N", "F = G * m1 * m2 / r^2"],
    correctIndex: 0,
    explanation: "Nyutonun ikinci qanununa görə cismə təsir edən əvəzləyici qüvvə kütlə ilə təcilin hasilinə bərabərdir: $F = ma$."
  },
  {
    id: "q_d2",
    topicId: "dinamika",
    text: "Kütləsi $5\\text{ kq}$ olan cismə təsir edən qüvvələrin əvəzləyicisi $20\\text{ N}$-dir. Cismin təcilini tapın.",
    options: ["0.25 m/s²", "4 m/s²", "100 m/s²", "15 m/s²"],
    correctIndex: 1,
    explanation: "$F = ma \\Rightarrow a = F / m$. Buradan $a = 20 / 5 = 4 \\text{ m/s}^2$ alırıq."
  },
  {
    id: "q_d3",
    topicId: "dinamika",
    text: "Elastiklik qüvvəsinin deformasiya böyüklüyündən asılılığını ifadə edən Huk qanununun düsturu hansıdır?",
    options: ["F = -k * x", "F = m * g", "F = \\mu * N", "F = G * m / r^2"],
    correctIndex: 0,
    explanation: "Huk qanununa görə elastiklik qüvvəsi deformasiya ilə düz mütənasib olub, onun əksinə yönəlir: $F = -kx$."
  },
  {
    id: "q_d4",
    topicId: "dinamika",
    text: "Sürtünmə qüvvəsinin düsturu hansıdır?",
    options: ["F = \\mu * N", "F = k * x", "F = m * a", "F = m * g"],
    correctIndex: 0,
    explanation: "Sürtünmə qüvvəsi sürüşmə sürtünmə əmsalı ilə sıxıcı (dayağın reaksiya) qüvvəsinin hasilinə bərabərdir: $F = \\mu N$."
  },
  {
    id: "q_d5",
    topicId: "dinamika",
    text: "Nyutonun üçüncü qanununa görə iki cismin qarşılıqlı təsir qüvvələri arasında hansı münasibət doğrudur?",
    options: ["F₁ = F₂", "F₁ = -F₂", "F₁ = 2*F₂", "F₁ * F₂ = 0"],
    correctIndex: 1,
    explanation: "Nyutonun üçüncü qanununa görə təsir əks təsirə bərabərdir. Qüvvələr modulca bərabər, istiqamətcə əksdir: $F_1 = -F_2$."
  },
  // Elektrik
  {
    id: "q_e1",
    topicId: "elektrik",
    text: "Dövrə hissəsi üçün Om qanununun düsturu hansıdır?",
    options: ["I = U / R", "I = U * R", "I = q / t", "I = P / U"],
    correctIndex: 0,
    explanation: "Om qanununa görə cərəyan şiddəti gərginliklə düz, müqavimətlə tərs mütənasibdir: $I = U / R$."
  },
  {
    id: "q_e2",
    topicId: "elektrik",
    text: "Müqaviməti $6\\ \\Omega$ və $12\\ \\Omega$ olan iki naqil ardıcıl qoşulduqda dövrənin ümumi müqaviməti nə qədər olar?",
    options: ["4 \\Omega", "8 \\Omega", "18 \\Omega", "72 \\Omega"],
    correctIndex: 2,
    explanation: "Ardıcıl birləşmədə müqavimətlər toplanır: $R = R_1 + R_2 = 6 + 12 = 18 \\ \\Omega$."
  },
  {
    id: "q_e3",
    topicId: "elektrik",
    text: "Müqaviməti $6\\ \\Omega$ və $12\\ \\Omega$ olan iki naqil paralel qoşulduqda dövrənin ümumi müqaviməti nə qədər olar?",
    options: ["4 \\Omega", "8 \\Omega", "18 \\Omega", "72 \\Omega"],
    correctIndex: 0,
    explanation: "Paralel birləşmədə ümumi müqavimət: $R = (R_1 \\times R_2) / (R_1 + R_2) = (6 \\times 12) / (6 + 12) = 72 / 18 = 4 \\ \\Omega$."
  },
  {
    id: "q_e4",
    topicId: "elektrik",
    text: "Elektrik gərginliyinin beynəlxalq sistemdə (BS) vahidi hansıdır?",
    options: ["Amper (A)", "Volt (V)", "Om (\\Omega)", "Coul (J)"],
    correctIndex: 1,
    explanation: "Gərginliyin vahidi Volt-dur (V). O, voltmetrlə ölçülür. Amper cərəyan şiddətinin, Om müqavimətin, Coul isə işin/enerjinin vahididir."
  },
  {
    id: "q_e5",
    topicId: "elektrik",
    text: "Elektrik cərəyanı şiddəti hansı cihazla ölçülür?",
    options: ["Voltmetr", "Ampermetr", "Ommetr", "Dinamometr"],
    correctIndex: 1,
    explanation: "Cərəyan şiddəti ($I$) ampermetrlə ölçülür və dövrəyə ardıcıl qoşulur."
  }
];

const DEFAULT_EXAM_CONFIG = {
  totalQuestions: 15,
  durationMinutes: 20,
  passingScore: 60
};

// Helper to read data from a file
function readData(fileKey: string) {
  const filePath = FILE_PATHS[fileKey];
  if (!fs.existsSync(filePath)) {
    if (fileKey === 'topics') {
      saveData('topics', DEFAULT_TOPICS);
      return DEFAULT_TOPICS;
    }
    if (fileKey === 'questions') {
      saveData('questions', DEFAULT_QUESTIONS);
      return DEFAULT_QUESTIONS;
    }
    if (fileKey === 'examConfig') {
      saveData('examConfig', DEFAULT_EXAM_CONFIG);
      return DEFAULT_EXAM_CONFIG;
    }
    saveData(fileKey, []);
    return [];
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading database file ${filePath}:`, err);
    return [];
  }
}

// Helper to write data to a file
function saveData(fileKey: string, data: any) {
  const filePath = FILE_PATHS[fileKey];
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing database file ${filePath}:`, err);
    return false;
  }
}

// Database Actions
export const db = {
  // --- USERS ---
  getUsers: () => readData('users') as any[],
  findUserByEmail: (email: string) => {
    const users = readData('users') as any[];
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  findUserById: (id: string) => {
    const users = readData('users') as any[];
    return users.find(u => u.id === id);
  },
  createUser: (userData: any) => {
    const users = readData('users') as any[];
    const newUser = {
      id: Date.now().toString(),
      role: 'student', // default role
      createdAt: new Date().toISOString(),
      ...userData
    };
    users.push(newUser);
    saveData('users', users);
    return newUser;
  },
  updateUserRole: (userId: string, role: string) => {
    const users = readData('users') as any[];
    const user = users.find(u => u.id === userId);
    if (user) {
      user.role = role;
      saveData('users', users);
      return user;
    }
    return null;
  },

  // --- TOPICS ---
  getTopics: () => readData('topics') as any[],
  getTopicById: (id: string) => {
    const topics = readData('topics') as any[];
    return topics.find(t => t.id === id);
  },
  createTopic: (topicData: any) => {
    const topics = readData('topics') as any[];
    const newTopic = {
      id: topicData.id || topicData.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      title: topicData.title,
      description: topicData.description || "",
      content: topicData.content || "",
      examples: topicData.examples || []
    };
    topics.push(newTopic);
    saveData('topics', topics);
    return newTopic;
  },
  updateTopic: (id: string, topicData: any) => {
    const topics = readData('topics') as any[];
    const index = topics.findIndex(t => t.id === id);
    if (index !== -1) {
      topics[index] = {
        ...topics[index],
        title: topicData.title,
        description: topicData.description || topics[index].description,
        content: topicData.content || topics[index].content,
        examples: topicData.examples || topics[index].examples
      };
      saveData('topics', topics);
      return topics[index];
    }
    return null;
  },
  deleteTopic: (id: string) => {
    let topics = readData('topics') as any[];
    const exists = topics.some(t => t.id === id);
    if (exists) {
      topics = topics.filter(t => t.id !== id);
      saveData('topics', topics);
      // Clean up associated questions
      let questions = readData('questions') as any[];
      questions = questions.filter(q => q.topicId !== id);
      saveData('questions', questions);
      return true;
    }
    return false;
  },

  // --- QUESTIONS ---
  getQuestions: () => readData('questions') as any[],
  getQuestionsByTopic: (topicId: string) => {
    const questions = readData('questions') as any[];
    return questions.filter(q => q.topicId === topicId);
  },
  createQuestion: (qData: any) => {
    const questions = readData('questions') as any[];
    const newQuestion = {
      id: 'q_' + Date.now().toString(),
      topicId: qData.topicId,
      text: qData.text,
      options: qData.options,
      correctIndex: parseInt(qData.correctIndex, 10),
      explanation: qData.explanation || ""
    };
    questions.push(newQuestion);
    saveData('questions', questions);
    return newQuestion;
  },
  deleteQuestion: (id: string) => {
    let questions = readData('questions') as any[];
    const exists = questions.some(q => q.id === id);
    if (exists) {
      questions = questions.filter(q => q.id !== id);
      saveData('questions', questions);
      return true;
    }
    return false;
  },
  updateQuestion: (id: string, qData: any) => {
    const questions = readData('questions') as any[];
    const index = questions.findIndex(q => q.id === id);
    if (index !== -1) {
      questions[index] = {
        ...questions[index],
        topicId: qData.topicId,
        text: qData.text,
        options: qData.options,
        correctIndex: parseInt(qData.correctIndex, 10),
        explanation: qData.explanation || ""
      };
      saveData('questions', questions);
      return questions[index];
    }
    return null;
  },

  // --- RESULTS ---
  getResults: () => readData('results') as any[],
  getUserResults: (userId: string) => {
    const results = readData('results') as any[];
    return results.filter(r => r.userId === userId);
  },
  saveResult: (resultData: any) => {
    const results = readData('results') as any[];
    const newResult = {
      id: 'res_' + Date.now().toString(),
      date: new Date().toISOString(),
      ...resultData
    };
    results.push(newResult);
    saveData('results', results);
    return newResult;
  },

  // --- EXAM CONFIG ---
  getExamConfig: () => readData('examConfig') as { totalQuestions: number; durationMinutes: number; passingScore: number },
  saveExamConfig: (config: any) => {
    const updatedConfig = {
      totalQuestions: parseInt(config.totalQuestions, 10) || DEFAULT_EXAM_CONFIG.totalQuestions,
      durationMinutes: parseInt(config.durationMinutes, 10) || DEFAULT_EXAM_CONFIG.durationMinutes,
      passingScore: parseInt(config.passingScore, 10) || DEFAULT_EXAM_CONFIG.passingScore
    };
    saveData('examConfig', updatedConfig);
    return updatedConfig;
  }
};
