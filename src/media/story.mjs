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
    title: t('A cyclist fell.\nI’m with him.', 'Spadl tu cyklista.\nJsem u něj.'),
    note: t(
      'The caller says she is with the cyclist. A phone location alone cannot establish that.',
      'Volající říká, že je u cyklisty. Ze samotné polohy telefonu to dispečer nepozná.',
    ),
  }
  const map = {
    kind: 'map',
    role: t('Phone location', 'Poloha telefonu'),
    seconds: 6,
    title: t('By the\nsports hall?', 'Jste u sportovní\nhaly?'),
    body: t(
      'The dispatcher checks the map. “Yes, on the cycle path,” she confirms.',
      'Dispečer ověří údaj z mapy. „Ano, na cyklostezce,“ potvrzuje volající.',
    ),
    note: t(
      'The circle indicates uncertainty. The caller confirms the place, so the dispatcher can focus on the cyclist.',
      'Kruh naznačuje přesnost polohy. Místo potvrdila volající. Dispečer se teď může soustředit na cyklistu.',
    ),
  }
  const ask = {
    kind: 'dispatcher',
    role: dispatcher,
    seconds: 5,
    title: t('Can you show me\nthe cyclist?', 'Můžete mi ukázat\ncyklistu?'),
    body: t('The dispatcher requests live video.', 'Dispečer požádá o živé video.'),
    note: t(
      'On a supported phone the caller can accept or decline. Keep the two steps separate.',
      'Na podporovaném telefonu může volající žádost přijmout nebo odmítnout. Ukažte oba kroky zvlášť.',
    ),
  }
  const share = {
    kind: 'cyclist',
    role: t('Live video', 'Živé video'),
    seconds: 5,
    title: t('She agrees to\nshare video.', 'Volající povolí\nsdílení videa.'),
    body: t(
      'The dispatcher sees the cyclist sitting beside his bike.',
      'Dispečer vidí, že muž sedí na zemi vedle kola.',
    ),
    note: t(
      'Describe only what is visible. The view is limited to the caller’s camera.',
      'Popište jen to, co je na záběru vidět. Mimo obraz může být další člověk.',
    ),
  }
  const confirm = {
    kind: 'confirm',
    role: dispatcher,
    seconds: 6,
    title: t('Is anyone else\nhurt?', 'Zranil se ještě\nněkdo?'),
    answer: t('No, just him.', 'Ne, jen on.'),
    note: t(
      'The dispatcher asks about people outside the frame. Only the caller can answer.',
      'Počet zraněných ze záběru nevyčteme. Dispečer se proto zeptá přímo volající.',
    ),
  }
  const integration = {
    kind: 'integration',
    role: t('Dispatch integration', 'Integrace do dispečinku'),
    seconds: 7,
    title: t('The map and video stay together.', 'Mapa i video u jednoho hovoru.'),
    body: t(
      'The dispatcher can see the caller’s location and live video in the system the team already uses.',
      'Dispečer může sledovat video vedle polohy volající v systému, ve kterém už pracuje.',
    ),
    note: t(
      'For an integration meeting, explain which data the local system receives. Use an approved demo to show controls.',
      'Při jednání o integraci upřesněte, která data místní systém přijímá. Ovládání předveďte ve schváleném demu.',
    ),
  }
  const end = {
    kind: 'end',
    title: t('Try a call.', 'Zkuste si hovor.'),
    seconds: 4,
    body: t('Take turns as caller and dispatcher.', 'Vystřídejte se v roli volajícího a dispečera.'),
    note: t(
      'Invite the audience to a training call in the demo environment.',
      'Pozvěte účastníky k testovacímu hovoru v ukázkovém prostředí.',
    ),
  }
  const transfer = {
    ...share,
    kind: 'transfer',
    title: t('The caller agrees to share video.', 'Volající povolí sdílení videa.'),
    seconds: 6,
  }
  return {
    slides: [start, map, ask, share, confirm, integration, end],
    video: [start, map, { ...ask, seconds: 6 }, transfer, confirm, integration, end],
    reel: [
      { ...start, title: t('A cyclist fell.', 'Spadl tu cyklista.'), seconds: 4 },
      {
        ...ask,
        body: '',
        title: t('Can you show\nme the cyclist?', 'Můžete mi\nukázat cyklistu?'),
        seconds: 4,
      },
      { ...share, body: '', seconds: 4 },
      { ...confirm, seconds: 5 },
      { ...end, body: '', seconds: 3 },
    ],
    posts: [
      {
        ...start,
        title: t('A cyclist fell.', 'Spadl tu cyklista.'),
        body: t(
          '“I’m with him, on the cycle path by the sports hall.”',
          '„Jsem u něj, na cyklostezce vedle sportovní haly.“',
        ),
      },
      {
        ...share,
        title: t('What can the\ndispatcher see?', 'Co vidí\ndispečer?'),
        body: t(
          'The caller accepts a video request. The dispatcher sees a man sitting beside his bike.',
          'Volající povolila sdílení videa. Dispečer vidí muže sedícího vedle kola.',
        ),
      },
      {
        ...ask,
        title: t('Is anyone\nelse hurt?', 'Zranil se ještě\nněkdo?'),
        body: t(
          '“No, just him.” The caller can see beyond the camera frame.',
          '„Ne, jen on.“ Volající vidí i to, co se do záběru nevejde.',
        ),
      },
    ],
    chat: [
      {
        kind: 'chat',
        role: t('Chat translation', 'Překlad chatu'),
        title: t('One question.\nTwo languages.', 'Jedna otázka.\nDva jazyky.'),
      },
    ],
  }
}

export function captions(language) {
  return language === 'cs'
    ? {
        posts:
          '„Spadl tu cyklista. Jsem u něj.“ Volající potvrdí místo na cyklostezce a povolí sdílení videa. Dispečer vidí muže vedle kola. Co se děje mimo záběr, se dozví od ní. Modelový hovor, snímky vytvořila AI.',
        chat: 'Co když volající mluví anglicky? V přeloženém chatu si s dispečerem upřesní, kolik lidí se zranilo. Modelová situace.',
        reel: 'Na záběru je jeden cyklista. Je ještě někdo zraněný? Odpověď dá volající. Modelový hovor, snímky vytvořila AI.',
      }
    : {
        posts:
          '“A cyclist fell. I’m with him.” The caller confirms the location and agrees to share video. The dispatcher sees a man sitting next to his bike. The caller can tell him what is outside the frame. Fictional call, AI-generated images.',
        chat: 'What if the caller and dispatcher speak different languages? They can use translated chat to confirm how many people are hurt. Fictional example.',
        reel: 'One cyclist is visible. Is anyone else hurt? The caller can answer. Fictional call, AI-generated images.',
      }
}
export function describe(s, language) {
  const scene =
    language === 'cs'
      ? {
          caller: 'Žena s telefonem u haly.',
          dispatcher: 'Dispečer se sluchátky.',
          map: 'Poloha telefonu poblíž sportovní haly.',
          cyclist: 'Cyklista sedí vedle kola.',
          transfer: 'Po souhlasu volající se obraz z jejího telefonu zobrazí vedle mapy.',
          integration: 'Poloha telefonu a záběr cyklisty vedle sebe.',
          chat: 'Dispečer se ptá, jestli se zranil i někdo další. Volající odpoví anglicky, že jen cyklista. Dispečer čte překlad.',
        }
      : {
          caller: 'A woman calling near a sports hall.',
          dispatcher: 'A dispatcher wearing a headset.',
          map: 'The phone location near a sports hall.',
          cyclist: 'A cyclist sitting by his bike.',
          transfer: 'With permission, the phone video appears beside the map.',
          integration: 'Phone location and video of the cyclist side by side.',
          chat: 'The dispatcher asks in Czech if anyone else is hurt. The caller replies in English that only the cyclist is hurt. The dispatcher reads the translation.',
        }
  return [
    scene[s.kind],
    s.role,
    s.title.replaceAll('\n', ' '),
    s.body,
    s.answer ? (language === 'cs' ? 'Volající · ' : 'Caller · ') + s.answer : '',
  ]
    .filter(Boolean)
    .join(' ')
}
