import { portrait } from './portrait'

// Everything here is fictional. The sample keeps its own today, so that it looks the same every day.
export const today = '2027-06-09'
export const me = 'Alex Rivera'

export type Person = { name: string; photo?: string; color?: 'teal' | 'violet' | 'amber' }
export const people: Person[] = [
  {
    name: me,
    photo: portrait({ hair: 'short', tint: '#3B2A22', skin: '#D9A27C', shirt: '#2F6F8F', back: '#DCE8EE' }),
  },
  {
    name: 'Nora Hale',
    photo: portrait({ hair: 'long', tint: '#A5562B', skin: '#F2C9AC', shirt: '#5B7F4B', back: '#EFE6D8' }),
  },
  // Without a photo a person keeps the same color everywhere.
  { name: 'Tom Birch', color: 'violet' },
  {
    name: 'Sam Lee',
    photo: portrait({ hair: 'bob', tint: '#22222A', skin: '#EFC29E', shirt: '#B9833A', back: '#E4E1F0' }),
  },
  {
    name: 'Mia Stone',
    photo: portrait({ hair: 'curls', tint: '#2A1C18', skin: '#8D5A3C', shirt: '#D9DDE2', back: '#F0DFD6' }),
  },
  {
    name: 'Leo Marsh',
    photo: portrait({ hair: 'beard', tint: '#6B4A33', skin: '#EDBE9B', shirt: '#3D4652', back: '#DDE9DF' }),
  },
  {
    name: 'Ada Finch',
    photo: portrait({ hair: 'bun', tint: '#8B8F98', skin: '#F0CDB4', shirt: '#7A5C8E', back: '#E9E4DA' }),
  },
]

export const projects = ['Field guide', 'Summer workshop', 'Team briefing', 'Venue signs', 'Photo archive']
export const customers = [
  'City library',
  'Green market',
  'Harbour museum',
  'Hill archive',
  'Lake hostel',
  'North gallery',
  'Oak school',
  'River studio',
  'Stone theatre',
]

export const states = ['To do', 'In progress', 'Done'] as const
export type State = (typeof states)[number]
export type Task = {
  id: number
  title: string
  description: string
  state: State
  person: string
  project?: string
  customer?: string
  due?: string
  /** Without a day, before all others. */
  soon?: boolean
}

const task = (
  id: number,
  state: State,
  due: string,
  title: string,
  [person, project, customer]: [string, string, string],
  description: string,
): Task => ({ id, state, due, title, person, project, customer, description })

export const sampleTasks: Task[] = [
  task(
    208,
    'To do',
    '2027-06-07',
    'Confirm the room for the opening day',
    [me, 'Summer workshop', 'Oak school'],
    'Ask for 24 seats and a projector.',
  ),
  task(
    214,
    'To do',
    '2027-06-09',
    'Print the pocket guide',
    ['Nora Hale', 'Field guide', 'City library'],
    'Leave 40 copies at the registration desk.',
  ),
  task(
    217,
    'To do',
    '2027-06-15',
    'Draw a map of the studio with the quiet room',
    ['Tom Birch', 'Venue signs', 'River studio'],
    'Mark the step-free entrance.',
  ),
  task(
    219,
    'To do',
    '2027-06-21',
    'Choose photos for the cover',
    ['Mia Stone', 'Photo archive', 'North gallery'],
    'Check that we may use them.',
  ),
  task(
    203,
    'In progress',
    '2027-06-09',
    'Write the welcome speech',
    ['Sam Lee', 'Team briefing', 'Harbour museum'],
    'Three minutes at most.',
  ),
  task(
    206,
    'In progress',
    '2027-06-11',
    'Translate the safety page',
    ['Leo Marsh', 'Field guide', 'Lake hostel'],
    'Use the wording from last year.',
  ),
  task(
    211,
    'In progress',
    '2027-06-14',
    'Plan the groups for the afternoon',
    [me, 'Summer workshop', 'City library'],
    'Six people in a group.',
  ),
  task(
    198,
    'Done',
    '2027-06-02',
    'Order name badges',
    ['Tom Birch', 'Summer workshop', 'Stone theatre'],
    'Ninety pieces with a clip.',
  ),
  task(
    201,
    'Done',
    '2027-06-04',
    'Scan the old programme',
    ['Ada Finch', 'Photo archive', 'Hill archive'],
    'Save it in the shared folder.',
  ),
  task(
    205,
    'Done',
    '2027-06-08',
    'Agree on the colors of the arrows',
    ['Nora Hale', 'Venue signs', 'Green market'],
    'Readable from ten metres.',
  ),
]

export const sampleDocuments = ['Field guide', 'Programme of the workshop', 'Safety page', 'Welcome speech']
export const workshops = ['Drawing outdoors', 'Printing by hand', 'Stories from the archive']

const at = (iso: string) => new Date(iso + 'T00:00:00Z')
export const day = (iso: string) =>
  at(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: iso.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
    timeZone: 'UTC',
  })

/** One decision: a day, a release that brings its day, or neither of them for as soon as possible. */
export type Deadline = { day?: string; release?: string }
export const releases = [
  { name: 'Summer programme', day: '2027-06-28' },
  { name: 'Map of the city', day: '2027-07-12' },
  { name: 'Autumn programme with the new venues', day: '2027-09-06' },
  { name: 'Winter catalogue', day: '2027-11-15' },
]
export const periods = [
  { name: 'Harbour festival', from: '2027-06-17', to: '2027-06-20' },
  { name: 'Move of the archive', from: '2027-07-05', to: '2027-07-09' },
]
