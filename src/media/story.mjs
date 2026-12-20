// One call, edited for a talk, a silent film and a phone. Keep deliberate line breaks.
export const formats = {
  slides: [1920, 1080],
  video: [1920, 1080],
  reel: [1080, 1920],
  posts: [1080, 1350],
  chat: [1080, 1080],
}

export function stories(language) {
  const cs = language === 'cs'
  const t = (en, cz) => (cs ? cz : en)
  const caller = t('Caller', 'Volající')
  const dispatcher = t('Dispatcher', 'Dispečer')
  const start = {
    kind: 'caller',
    role: caller,
    seconds: 6,
    title: t(
      'I’m at the hall.\nI can’t tell which\nentrance this is.',
      'Jsem u haly.\nNevím, který\nje to vchod.',
    ),
    note: t(
      'Let the audience hear what the caller can say. Give them a moment to picture the place.',
      'Začněte slovy volající. Nechte publikum chvíli přemýšlet, jak si místo představuje.',
    ),
  }
  const map = {
    kind: 'map',
    role: t('Caller location', 'Poloha volající'),
    seconds: 6,
    title: t('One building.\nTwo entrances.', 'Jedna hala.\nDva vchody.'),
    body: t(
      'The dispatcher can see the area on the map. Which door is she near?',
      'Dispečer na mapě vidí okolí haly. U kterých dveří ale volající stojí?',
    ),
    note: t(
      'Point to the two entrances. The shaded area represents uncertainty in this illustration.',
      'Ukažte na oba vchody. Kruh znázorňuje nejistotu polohy v téhle modelové situaci.',
    ),
  }
  const ask = {
    kind: 'dispatcher',
    role: dispatcher,
    seconds: 5,
    title: t('Could you show\nme the entrance?', 'Můžete mi\nukázat vchod?'),
    body: t('The dispatcher requests live video.', 'Dispečer požádá o živé video.'),
    note: t(
      'Give the caller a choice. On a supported phone she can accept the request or decline it.',
      'Dejte volající možnost volby. Na podporovaném telefonu může žádost přijmout nebo odmítnout.',
    ),
  }
  const share = {
    kind: 'stairs',
    role: t('Live video', 'Živé video'),
    seconds: 5,
    title: t('She chooses\nto share video.', 'Volající povolí\nsdílení videa.'),
    body: t('Now they can both see the yellow stairs.', 'Teď oba vidí žluté schody.'),
    note: t(
      'Keep the landmark visible. Allow the audience to spot it before you name it.',
      'Nechte publikum všimnout si schodů. Teprve pak je pojmenujte.',
    ),
  }
  const confirm = {
    kind: 'confirm',
    role: dispatcher,
    seconds: 6,
    title: t('Are you by the\nyellow stairs?', 'Stojíte u těch\nžlutých schodů?'),
    answer: t('Yes, right below them.', 'Ano, přímo pod nimi.'),
    note: t(
      'Pause for the reply. The caller confirms the entrance in her own words.',
      'Přečtěte otázku a po krátké pauze odpověď. Místo potvrdila sama volající.',
    ),
  }
  const integration = {
    kind: 'integration',
    role: t('Dispatch integration', 'Integrace do dispečinku'),
    seconds: 7,
    title: t('One call on the dispatcher’s screen.', 'Jeden hovor na obrazovce dispečera.'),
    body: t(
      'NG-SOS can bring location and live video into the dispatch system your team uses.',
      'NG-SOS umí předat polohu a živé video do systému, ve kterém dispečer pracuje.',
    ),
    note: t(
      'For an integration meeting, show where the two views fit. Switch to a cleared demo for the actual controls.',
      'Při jednání o integraci ukažte, kam obě informace patří. Ovládání předveďte ve schváleném demu.',
    ),
  }
  const end = {
    kind: 'end',
    title: 'Listen first.',
    seconds: 4,
    body: t('Try the call from both sides.', 'Vyzkoušejte si hovor z obou stran.'),
    note: t(
      'Invite two people to take the roles in a training call. Leave the address on screen.',
      'Nabídněte dvěma lidem, aby si v ukázkovém hovoru vyzkoušeli obě role. Nechte na plátně adresu.',
    ),
  }
  const transfer = {
    kind: 'transfer',
    role: t('Live video', 'Živé video'),
    seconds: 6,
    title: t('The caller agrees to share video.', 'Volající povolí sdílení videa.'),
    body: t('The dispatcher sees the entrance during the call.', 'Dispečer během hovoru vidí vchod.'),
  }
  const question = t('Which entrance?', 'Který vchod?')
  return {
    slides: [start, map, ask, share, confirm, integration, end],
    video: [
      start,
      {
        ...map,
        body: t(
          'The map shows the hall. Which door is she near?',
          'Na mapě je hala. U kterých dveří stojí volající?',
        ),
      },
      { ...ask, seconds: 6 },
      transfer,
      confirm,
      {
        ...integration,
        body: t(
          'NG-SOS can bring both views into the dispatch system.',
          'NG-SOS umí oba pohledy předat do dispečerského systému.',
        ),
      },
      { ...end, body: t('A shared view of the scene.', 'Společný pohled na místo události.') },
    ],
    reel: [
      { ...start, title: t('I can’t see a\ndoor number.', 'Nevidím číslo\nvchodu.'), seconds: 4 },
      {
        ...ask,
        body: '',
        title: t('Could you show me\nthe entrance?', 'Můžete mi\nukázat vchod?'),
        seconds: 4,
      },
      {
        ...share,
        title: t('She agrees to\nshare video.', 'Volající povolí\nsdílení videa.'),
        body: '',
        seconds: 4,
      },
      {
        ...confirm,
        title: t('By the yellow stairs?', 'U žlutých schodů?'),
        answer: t('Yes, right below.', 'Ano, přímo pod nimi.'),
        seconds: 5,
      },
      { ...end, body: '', seconds: 3 },
    ],
    posts: [
      {
        ...start,
        title: question,
        body: t(
          'I’m at the sports hall. I can’t see a door number.',
          'Jsem u sportovní haly. Číslo vchodu nevidím.',
        ),
      },
      {
        ...share,
        role: t('What the caller sees', 'Pohled volající'),
        title: t('Two doors.\nOne staircase.', 'Dva vchody.\nJedny schody.'),
        body: t(
          'The dispatcher asks for video. The caller agrees to share her view.',
          'Dispečer požádá o video. Volající se rozhodne ukázat mu vchod.',
        ),
      },
      {
        ...ask,
        role: dispatcher,
        title: t('By the yellow stairs?', 'U žlutých schodů?'),
        body: t('“Yes, right below them,” the caller confirms.', '„Ano, přímo pod nimi,“ potvrdí volající.'),
      },
    ],
    chat: [
      {
        kind: 'chat',
        role: t('Chat translation', 'Překlad chatu'),
        title: t('One entrance.\nTwo languages.', 'Jeden vchod.\nDva jazyky.'),
      },
    ],
  }
}

export function captions(language) {
  return language === 'cs'
    ? {
        posts:
          '„U kterého vchodu jste?“ Když člověk volá o pomoc, nemusí znát název ulice ani číslo na dveřích. V naší ukázce vidí dispečer na mapě sportovní halu. Požádá o video a volající ho povolí. Teď se může zeptat na něco, co oba vidí. „Stojíte u těch žlutých schodů?“ „Ano, přímo pod nimi.“',
        chat: 'Volající píše anglicky, dispečer česky. V chatu NG-SOS vidí oba překlad a mohou si upřesnit, o kterém vchodu mluví. Takhle vypadá krátká výměna zpráv z modelového hovoru.',
        reel: 'Dva vchody u stejné haly. Jak si volající a dispečer upřesní, který to je? Ukázka sdílení videa během hovoru s NG-SOS.',
      }
    : {
        posts:
          '“Which entrance are you at?” Someone calling for help may not know the street name or the door number. In this example the dispatcher sees the sports hall on a map and asks for video. The caller agrees. Now the dispatcher can ask about something they both see. “Are you by the yellow stairs?” “Yes, right below them.”',
        chat: 'The caller writes in English and the dispatcher in Czech. With translation in NG-SOS chat, each can read the other’s message and confirm which entrance they mean. Here’s a short exchange from a sample call.',
        reel: 'Two doors at the same sports hall. How do you know which one the caller means? Watch the caller and dispatcher use live video during a call with NG-SOS.',
      }
}

export function describe(s, language) {
  const scene =
    language === 'cs'
      ? {
          caller: 'Žena s telefonem u haly.',
          dispatcher: 'Dispečer se sluchátky.',
          map: 'Na plánku haly jsou vchody A a B v jednom kruhu.',
          stairs: 'Šedé dveře pod žlutými schody.',
          transfer: 'Záběr žlutých schodů z telefonu se objeví vedle mapy u dispečera.',
          integration: 'Plánek haly a snímek vchodu vedle sebe.',
          chat: 'Dispečer se ptá, který vchod volající vidí. Anglickou odpověď o žlutých schodech vidí přeloženou do češtiny.',
        }
      : {
          caller: 'A woman on the phone at the hall.',
          dispatcher: 'A dispatcher wearing a headset.',
          map: 'The circle on the map includes entrances A and B.',
          stairs: 'A grey door under yellow stairs.',
          transfer: 'The phone’s view of the yellow stairs appears alongside the dispatcher’s map.',
          integration: 'Map and entrance side by side.',
          chat: 'The dispatcher asks which entrance the caller can see. Her reply about the yellow stairs is translated from English into Czech.',
        }
  return [
    scene[s.kind],
    s.role ? s.role + ' ·' : '',
    s.title.replaceAll('\n', ' '),
    s.body,
    s.answer ? (language === 'cs' ? 'Volající · ' : 'Caller · ') + s.answer : '',
  ]
    .filter(Boolean)
    .join(' ')
}
