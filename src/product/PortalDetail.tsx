import { useId, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  Copy,
  Ellipsis,
  FileText,
  Forward,
  LocateFixed,
  MapPin,
  MessagesSquare,
  Paperclip,
  SendHorizontal,
  SmartphoneNfc,
  Video,
} from 'lucide-react'
import { PortalMap, type Exercise } from './PortalMap'
import { age } from './portalTime'

type DetailProps = {
  item: Exercise
  ready: boolean
  onBack: () => void
  backHref: string
}

const panels = { Caller: FileText, Map: MapPin, Video, Chat: MessagesSquare, More: Ellipsis }

const dateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const dateLabel = (timestamp: number) => dateFormat.format(timestamp).replace(', ', ' ')

function DetailSection({
  title,
  children,
  collapsed,
}: {
  title: string
  children: ReactNode
  collapsed?: boolean
}) {
  return (
    <details open={!collapsed}>
      <summary>
        {title}
        <ChevronDown />
      </summary>
      {children}
    </details>
  )
}

function CopyValue({ value, label, ready }: { value: string; label: string; ready: boolean }) {
  const [notice, setNotice] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setNotice('Copied')
    } catch {
      setNotice('Select the text to copy it.')
    }
  }
  return (
    <dd>
      <span>{value}</span>
      <button
        type="button"
        className="portal-copy"
        aria-label={label}
        disabled={!ready}
        onClick={copy}
        onBlur={() => setNotice('')}
      >
        <Copy size={17} strokeWidth={1.5} />
      </button>
      <span className="portal-copy-result" role="status">
        {notice}
      </span>
    </dd>
  )
}

// Project the fictional campus onto a small grid for the sample coordinate readout.
function coordinates({ x, y }: Exercise) {
  const dms = (degrees: number) => {
    const seconds = Math.floor(degrees * 3600)
    return `${Math.floor(seconds / 3600)}° ${Math.floor(seconds / 60) % 60}' ${seconds % 60}"`
  }
  return `${dms(50 + (39 - y) / 10000)}N ${dms(15 + (x - 49) / 10000)}E`
}

function CallerDetails({
  item,
  ready,
  received,
}: Pick<DetailProps, 'item' | 'ready'> & { received: number }) {
  return (
    <section className="portal-caller" aria-label="Caller details" tabIndex={0}>
      <DetailSection title={`${item.id} · ${item.place}`}>
        <dl>
          <div>
            <dt>time received</dt>
            <dd>{dateLabel(received)}</dd>
          </div>
          <div>
            <dt>closing time</dt>
            <dd>{dateLabel(received + 8 * 60000)}</dd>
          </div>
          <div>
            <dt>note</dt>
            <dd>{item.note || '–'}</dd>
          </div>
        </dl>
      </DetailSection>
      <DetailSection title="Patient" collapsed>
        <dl>
          <div>
            <dt>description</dt>
            <dd>–</dd>
          </div>
        </dl>
      </DetailSection>
      <DetailSection title="Caller">
        <dl>
          <div>
            <dt>name</dt>
            <dd>{item.name || '–'}</dd>
          </div>
          <div>
            <dt>phone</dt>
            {item.phone ? (
              <CopyValue label="Copy phone number" value={item.phone} ready={ready} />
            ) : (
              <dd>–</dd>
            )}
          </div>
          <div>
            <dt>health insurance no.</dt>
            <dd>–</dd>
          </div>
        </dl>
      </DetailSection>
      <DetailSection title="Caller location">
        <div className="portal-source">
          <SmartphoneNfc /> from web app
        </div>
        <dl>
          <div>
            <dt>coordinates</dt>
            <CopyValue label="Copy coordinates" value={coordinates(item)} ready={ready} />
          </div>
          <div>
            <dt>approximate address</dt>
            <dd>
              {item.place}
              {item.place === 'Workshop B' && ' · East entrance'}, Campus
            </dd>
          </div>
        </dl>
        <dl className="portal-accuracy">
          <div>
            <dt>search area</dt>
            <dd>18 m</dd>
          </div>
          <div>
            <dt>altitude</dt>
            <dd>–</dd>
          </div>
        </dl>
      </DetailSection>
      <DetailSection title="Additional data">
        <dl>
          <div>
            <dt>call sign</dt>
            <dd>–</dd>
          </div>
        </dl>
      </DetailSection>
    </section>
  )
}

function ChatHistory({ item, received }: { item: Exercise; received: number }) {
  const messages =
    item.place === 'Workshop B'
      ? [
          'I am outside Workshop B.',
          'Which entrance can you see?',
          'The east entrance, by the blue doors.',
          'Thank you. I can see your position on the map.',
        ]
      : [`I am at ${item.place}.`, 'Thank you. I can see your position on the map.']
  const sentAfter = [25, 48, 69, 85]
  return (
    <section className="portal-chat" aria-label="Chat history">
      <ol aria-label="Archived messages" tabIndex={0}>
        {messages.map((text, index) => {
          const sent = received + sentAfter[index] * 1000
          const speaker = index % 2 ? 'Dispatcher' : 'Caller'
          return (
            <li key={index}>
              <time dateTime={new Date(sent).toISOString().slice(0, 19)} title={dateLabel(sent)}>
                <span>{speaker} </span>
                {age(sent)}
              </time>
              {text}
            </li>
          )
        })}
      </ol>
      <div className="portal-composer">
        <label>
          <input type="checkbox" role="switch" disabled /> Translate
        </label>
        <input aria-label="Message" type="text" disabled />
        <div>
          <button type="button" disabled aria-label="Attach file">
            <Paperclip size={18} />
          </button>
          <button type="button" disabled aria-label="Share location">
            <LocateFixed size={18} />
          </button>
          <button type="button" disabled aria-label="Send message">
            <SendHorizontal size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}

function incidentLink(id: string) {
  const url = new URL(window.location.href)
  if (url.protocol === 'file:') {
    const params = new URLSearchParams(url.hash.slice(1))
    params.set('incident', id)
    url.hash = params.toString()
  } else {
    url.searchParams.set('incident', id)
  }
  return url.href
}

function ShareDialog({ dialog, link }: { dialog: RefObject<HTMLDialogElement | null>; link: string }) {
  const field = useRef<HTMLInputElement>(null)
  const title = useId()
  const [notice, setNotice] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setNotice('Link copied.')
    } catch {
      field.current?.select()
      setNotice('Copy the selected link manually.')
    }
  }

  return (
    <dialog
      ref={dialog}
      className="portal-crew"
      aria-labelledby={title}
      onClose={() => setNotice('')}
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.stopPropagation()
      }}
    >
      <strong id={title}>Share with crew</strong>
      <p>Copy a link to this training incident. No message will be sent.</p>
      {link.startsWith('file:') && <p>This file link only works on this device.</p>}
      <input
        aria-label="Incident link"
        ref={field}
        readOnly
        value={link}
        onFocus={(event) => event.currentTarget.select()}
      />
      <p role="status">{notice}</p>
      <div>
        <button type="button" onClick={() => dialog.current?.close()}>
          Close
        </button>
        <button type="button" onClick={copy}>
          <Copy size={18} /> Copy link
        </button>
      </div>
    </dialog>
  )
}

export function PortalDetail({ item, ready, onBack, backHref }: DetailProps) {
  const [panel, setPanel] = useState('Caller')
  const dialog = useRef<HTMLDialogElement>(null)
  const share = (
    <button
      type="button"
      className="portal-share"
      aria-haspopup="dialog"
      disabled={!ready}
      onClick={() => dialog.current?.showModal()}
    >
      <Forward /> Share with crew
    </button>
  )
  const received = Date.parse(`${item.date}T${item.time}Z`)
  const backLabel = /[?#&]view=list(?:&|$)/.test(backHref) ? 'Back to list' : 'Back to archive'
  return (
    <div className="portal-detail" data-panel={panel}>
      <div className="portal-closed">
        <a
          href={backHref}
          className="portal-back"
          aria-label={backLabel}
          onClick={(event) => {
            if (
              !ready ||
              event.defaultPrevented ||
              event.button !== 0 ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey ||
              event.shiftKey
            )
              return
            event.preventDefault()
            onBack()
          }}
        >
          <ArrowLeft size={18} />
          <span>{backLabel}</span>
        </a>
        <span>Incident closed</span>
      </div>
      <div className="portal-panel-switch" role="group" aria-label="Incident panels">
        {Object.entries(panels).map(([name, Icon]) => (
          <button
            type="button"
            key={name}
            disabled={!ready}
            aria-pressed={name === panel}
            onClick={() => setPanel(name)}
          >
            <Icon /> {name}
          </button>
        ))}
      </div>
      <CallerDetails item={item} ready={ready} received={received} />
      <div className="portal-geo">
        {share}
        <PortalMap items={[item]} selected={item} ready={ready} />
      </div>
      <div className="portal-communications">
        <section className="portal-video" aria-label="Video" data-recorded={item.hasVideo}>
          <strong>
            <Video /> {item.hasVideo ? 'Video recorded' : 'No video recorded'}
          </strong>
          {item.hasVideo && <p>Playback is unavailable in this training workspace.</p>}
        </section>
        <ChatHistory item={item} received={received} />
      </div>
      <section className="portal-more" aria-label="More">
        <strong>
          {item.id} · {item.place}
        </strong>
        <p>Training centre</p>
        {share}
      </section>
      <ShareDialog dialog={dialog} link={ready ? incidentLink(item.id) : ''} />
    </div>
  )
}
