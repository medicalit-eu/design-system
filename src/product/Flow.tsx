import { CalendarRange, FileText } from 'lucide-react'
import { useState } from 'react'
import { AppearanceSwitches, useAppearance } from './AppearanceSwitches'
import { AddInPlace, type Request } from './flow/AddInPlace'
import { Board } from './flow/Board'
import { people, sampleDocuments, sampleTasks, states, workshops } from './flow/data'
import { Face } from './flow/parts'
import { Shell, type Area, type Creation } from './flow/Shell'
import { useDemoReady } from './useDemoReady'
import './controls.css'
import './appearance.css'
import './flow.css'

/** A small application that shows how a screen leads people through the work. */
export function Flow({ logo, menu }: { logo: string; menu: 'side' | 'top' }) {
  const ready = useDemoReady()
  const appearance = useAppearance()
  const [area, setArea] = useState<Area>('Board')
  const [request, setRequest] = useState<Request>()
  const [tasks, setTasks] = useState(sampleTasks)
  const [documents, setDocuments] = useState(sampleDocuments)

  function show(next: Area) {
    setArea(next)
    setRequest(undefined)
  }
  function create(what: Creation) {
    setArea(what === 'task' ? 'Board' : 'Documents')
    setRequest({ place: what === 'task' ? states[0] : 'Documents' })
  }

  return (
    <div className="ng-flow">
      <div className="flow-settings" role="group" aria-label="Appearance of the sample">
        <AppearanceSwitches {...appearance} ready={ready} />
      </div>
      <div className="flow-app" data-menu={menu} {...appearance.attributes}>
        <Shell menu={menu} logo={logo} area={area} onArea={show} onCreate={create} ready={ready} />
        {/* The board stays mounted, so a visit to another area keeps the search and the filters. */}
        <div className="flow-work" hidden={area !== 'Board'}>
          <h2>Board</h2>
          <Board
            tasks={tasks}
            onAdd={(task) => setTasks([...tasks, task])}
            request={request}
            onRequest={setRequest}
            ready={ready}
          />
        </div>
        {area !== 'Board' && (
          <div className="flow-work">
            <h2>{area}</h2>
            <ul className="flow-rows">
              {area === 'People' &&
                people.map(({ name }) => (
                  <li key={name}>
                    <Face name={name} />
                    {name}
                  </li>
                ))}
              {area === 'Workshops' &&
                workshops.map((title) => (
                  <li key={title}>
                    <CalendarRange aria-hidden="true" />
                    {title}
                  </li>
                ))}
              {area === 'Documents' &&
                documents.map((title, index) => (
                  <li key={index}>
                    <FileText aria-hidden="true" />
                    {title}
                  </li>
                ))}
            </ul>
            {area === 'Documents' && (
              <AddInPlace
                noun="document"
                request={request}
                onOpen={() => setRequest({ place: 'Documents' })}
                onClose={() => setRequest(undefined)}
                onAdd={(title) => setDocuments([...documents, title])}
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
