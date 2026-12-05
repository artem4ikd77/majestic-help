import type { DetentionStage, LawDocument } from '../types/legal.ts';
import { CODES_DATA } from './codesData.ts';
import { CONSTITUTIONAL_LAWS_DATA, STATE_LAWS_DATA } from './statutesData.ts';

export const CHARTERS_DATA: LawDocument[] = [
  {
    id: 'charter-prosecutor',
    slug: 'charter-prosecutor',
    shortName: 'Устав Офиса Генпрокурора',
    title: 'Устав Офиса Генерального Прокурора штата Сан-Андреас',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Генеральный прокурор',
    verificationNote:
      'Точное наименование документа подтверждено на docossum.com/legal/orlando.',
    summary:
      'Регламентирует деятельность сотрудников Прокуратуры, порядок проверок, вынесения постановлений и участия в процессуальных действиях.',
    chapters: [
      {
        id: 'proc-ch-u-1',
        number: 'Обзор устава',
        title: 'Служебный регламент',
        articles: [
          {
            id: 'proc-u-overview',
            number: 'Положение',
            title: 'Обязанности и полномочия прокуроров',
            content: [
              'Определяет внутренний распорядок Офиса Генерального прокурора, правила рассмотрения жалоб и оформления прокурорских постановлений.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'charter-lspd',
    slug: 'charter-lspd',
    shortName: 'Устав LSPD',
    title: 'Внутренний устав Los Santos Police Department (LSPD)',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Шеф LSPD / Минюст',
    verificationNote: 'Наличие устава подтверждено в перечне ведомств на docossum.com.',
    summary:
      'Внутренний распорядок, субординация, отделы, правила рации, автопарка и дисциплинарная ответственность сотрудников LSPD.',
    chapters: [
      {
        id: 'lspd-ch-1',
        number: 'Обзор устава',
        title: 'Служба в департаменте полиции',
        articles: [
          {
            id: 'lspd-overview',
            number: 'Положение',
            title: 'Дисциплина и структура LSPD',
            content: [
              'Регламентирует обязанности офицеров полиции, порядок несения патрульной службы и соблюдения субординации.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'charter-lscsd',
    slug: 'charter-lscsd',
    shortName: 'Устав LSCSD',
    title: 'Внутренний устав Los Santos County Sheriff Department (LSCSD)',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Шериф LSCSD / Минюст',
    verificationNote: 'Наличие устава подтверждено в перечне ведомств на docossum.com.',
    summary:
      'Служебный регламент департамента шерифа, порядок патрулирования округа Блейн и правила использования служебного транспорта.',
    chapters: [
      {
        id: 'lscsd-ch-1',
        number: 'Обзор устава',
        title: 'Служба в департаменте шерифа',
        articles: [
          {
            id: 'lscsd-overview',
            number: 'Положение',
            title: 'Порядок службы в LSCSD',
            content: [
              'Устанавливает внутренние правила департамента шерифа, отчётность и дисциплинарные нормы.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'charter-fib',
    slug: 'charter-fib',
    shortName: 'Устав FIB',
    title: 'Внутренний устав Federal Investigation Bureau (FIB)',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Директор FIB / Минюст',
    verificationNote: 'Наличие устава подтверждено в перечне ведомств на docossum.com.',
    summary:
      'Положение о секретности, работе отделов и дисциплинарных правилах агентов FIB.',
    chapters: [
      {
        id: 'fib-ch-u-1',
        number: 'Обзор устава',
        title: 'Регламент Бюро',
        articles: [
          {
            id: 'fib-u-overview',
            number: 'Положение',
            title: 'Секретность и правила службы в FIB',
            content: [
              'Определяет внутренние стандарты работы федеральных агентов, использование опознавательных знаков и служебного снаряжения.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'charter-sang',
    slug: 'charter-sang',
    shortName: 'Устав SANG',
    title: 'Воинский устав San Andreas National Guard (SANG)',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Генерал SANG / Минобороны',
    verificationNote: 'Наличие устава подтверждено в перечне ведомств на docossum.com.',
    summary:
      'Правила караульной службы на КПП Форт-Занкудо, воинская дисциплина, строй и увольнительное время.',
    chapters: [
      {
        id: 'sang-ch-u-1',
        number: 'Обзор устава',
        title: 'Караульная и гарнизонная служба',
        articles: [
          {
            id: 'sang-u-overview',
            number: 'Положение',
            title: 'Воинский распорядок SANG',
            content: [
              'Регламентирует пропускной режим на КПП, обязанности военнослужащих и порядок несения службы на территории военной базы.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'charter-ems',
    slug: 'charter-ems',
    shortName: 'Устав EMS',
    title: 'Внутренний устав Emergency Medical Services (EMS)',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Главный врач EMS / Минздрав',
    verificationNote: 'Наличие устава подтверждено в перечне ведомств на docossum.com.',
    summary:
      'Регламент дежурств в больницах штата, ценовая политика медицинских услуг и этика врача.',
    chapters: [
      {
        id: 'ems-ch-u-1',
        number: 'Обзор устава',
        title: 'Медицинский регламент',
        articles: [
          {
            id: 'ems-u-overview',
            number: 'Положение',
            title: 'Порядок работы сотрудников EMS',
            content: [
              'Определяет правила приёма пациентов, выезда на вызовы и соблюдения врачебной тайны.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'charter-gov',
    slug: 'charter-gov',
    shortName: 'Устав GOV',
    title: 'Устав Правительства штата Сан-Андреас (GOV)',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Губернатор / Вице-Губернатор',
    verificationNote: 'Наличие устава подтверждено в перечне ведомств на docossum.com.',
    summary:
      'Внутренний распорядок сотрудников Капитолия, министерств и аппарата Правительства.',
    chapters: [
      {
        id: 'gov-ch-u-1',
        number: 'Обзор устава',
        title: 'Гражданская государственная служба',
        articles: [
          {
            id: 'gov-u-overview',
            number: 'Положение',
            title: 'Режим работы Правительства',
            content: [
              'Регламентирует рабочий график, субординацию и правила взаимодействия сотрудников Правительства с гражданами.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'charter-bar',
    slug: 'charter-bar',
    shortName: 'Устав Коллегии адвокатов',
    title: 'Устав Коллегии адвокатов штата Сан-Андреас',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Глава Коллегии адвокатов',
    verificationNote: 'Наличие устава подтверждено в перечне ведомств на docossum.com.',
    summary:
      'Порядок работы государственных адвокатов, дежурства по вызовам в КПЗ и профессиональные стандарты защиты.',
    chapters: [
      {
        id: 'bar-ch-u-1',
        number: 'Обзор устава',
        title: 'Стандарты адвокатской палаты',
        articles: [
          {
            id: 'bar-u-overview',
            number: 'Положение',
            title: 'Деятельность Коллегии адвокатов',
            content: [
              'Регулирует правила оказания юридической помощи задержанным и соблюдение адвокатской тайны.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'charter-wn',
    slug: 'charter-wn',
    shortName: 'Устав Weazel News',
    title: 'Устав информационного агентства Weazel News',
    category: 'charters',
    updatedAt: 'Orlando · Редакция 2026',
    authority: 'Генеральный директор Weazel News',
    verificationNote: 'Наличие устава подтверждено в перечне ведомств на docossum.com.',
    summary:
      'Правила редактирования объявлений, проведения эфиров, журналистских расследований и работы съёмочных групп.',
    chapters: [
      {
        id: 'wn-ch-u-1',
        number: 'Обзор устава',
        title: 'Редакционная дисциплина',
        articles: [
          {
            id: 'wn-u-overview',
            number: 'Положение',
            title: 'Стандарты работы Weazel News',
            content: [
              'Устанавливает требования к публикациям и соблюдению ст. 10.5 Правил государственных организаций.',
            ],
          },
        ],
      },
    ],
  },
];

export const ALL_ORLANDO_LAWS: LawDocument[] = [
  ...CODES_DATA,
  ...CONSTITUTIONAL_LAWS_DATA,
  ...STATE_LAWS_DATA,
  ...CHARTERS_DATA,
];

export const MIRANDA_TEXT =
  'Вы имеете право хранить молчание. Всё, что вы скажете, может и будет использовано против вас в суде. Вы имеете право на адвоката. Если вы не можете оплатить услуги адвоката, он будет предоставлен вам государством. Также вы имеете право на один телефонный звонок после регистрации. Вы поняли свои права?';

export const DETENTION_STAGES: DetentionStage[] = [
  {
    id: 'st-1',
    step: 1,
    title: 'Ограничение свободы (наручники)',
    requirement:
      'Надеть наручники на подозреваемого и пресечь угрозу безопасности окружающих.',
    legalBasis: 'Процессуальный кодекс',
  },
  {
    id: 'st-2',
    step: 2,
    title: 'Идентификация сотрудника',
    requirement:
      'Назвать свою организацию и предъявить служебный жетон, нашивку, бейдж или удостоверение.',
    legalBasis: 'Процессуальный кодекс',
    criticalNote:
      'При прямой угрозе жизни идентификация допускается после доставки в безопасное место.',
  },
  {
    id: 'st-3',
    step: 3,
    title: 'Разъяснение причины задержания',
    requirement:
      'Чётко озвучить задержанному, в чём именно он подозревается и по каким статьям.',
    legalBasis: 'Процессуальный кодекс',
  },
  {
    id: 'st-4',
    step: 4,
    title: 'Первичный обыск и установление личности',
    requirement:
      'Провести первичный обыск, снять маску при необходимости и проверить документы.',
    legalBasis: 'Процессуальный кодекс',
  },
  {
    id: 'st-5',
    step: 5,
    title: 'Зачтение правила Миранды',
    requirement:
      'Зачитать права задержанного и получить однозначный ответ («Да, понял» / «Нет»).',
    legalBasis: 'Процессуальный кодекс',
  },
  {
    id: 'st-6',
    step: 6,
    title: 'Доставка в допросную / КПЗ',
    requirement:
      'Доставить задержанного на служебном транспорте в ближайший участок LSPD, LSCSD или штаб FIB.',
    legalBasis: 'Процессуальный кодекс',
  },
  {
    id: 'st-7',
    step: 7,
    title: 'Реализация прав (Адвокат и звонок)',
    requirement:
      'Предоставить телефонный звонок и вызвать адвоката в соответствии с установленным регламентом.',
    legalBasis: 'Процессуальный кодекс',
  },
  {
    id: 'st-8',
    step: 8,
    title: 'Вызов прокурора и руководства (для госслужащих)',
    requirement:
      'Если задержанный — сотрудник госструктуры, обязателен вызов прокурора и руководства его организации.',
    legalBasis: 'Процессуальный кодекс',
  },
  {
    id: 'st-9',
    step: 9,
    title: 'Вторичный обыск и изъятие',
    requirement:
      'Перед помещением в камеру провести полный обыск и изъять нелегальные предметы.',
    legalBasis: 'Процессуальный кодекс',
  },
  {
    id: 'st-10',
    step: 10,
    title: 'Оформление DataBase и арест',
    requirement:
      'Зафиксировать статьи, выдать итоговый уровень розыска согласно ПГО и поместить задержанного в КПЗ/ФТ.',
    legalBasis: 'ПК и ПГО',
  },
];
