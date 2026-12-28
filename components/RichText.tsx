'use client'

import React from 'react'

function renderInline(text: string): React.ReactNode[] {
  // Matches **bold**, __bold__, *italic*, _italic_, or `code`
  const tokenRegex = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|`[^`]+`)/g
  const parts = text.split(tokenRegex)

  return parts.map((part, idx) => {
    if (!part) return null
    if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) {
      return (
        <em key={idx} className="italic text-accent-cyan/90">
          {part.slice(1, -1)}
        </em>
      )
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-white/10 text-accent-cyan font-mono text-[0.9em]"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>
  })
}

export default function RichText({
  content,
  className = '',
}: {
  content?: string
  className?: string
}) {
  if (!content?.trim()) return null

  const lines = content.split(/\r?\n/)
  const blocks: React.ReactNode[] = []
  let listItems: string[] = []

  const flushList = (keyPrefix: number) => {
    if (listItems.length === 0) return
    blocks.push(
      <ul key={`list-${keyPrefix}`} className="space-y-2 pl-1 my-3">
        {listItems.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-text-secondary leading-relaxed">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan mt-2 flex-shrink-0" />
            <span>{renderInline(item)}</span>
          </li>
        ))}
      </ul>
    )
    listItems = []
  }

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim()
    if (!line) {
      flushList(index)
      return
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      listItems.push(line.slice(2).trim())
      return
    }

    flushList(index)

    if (line.startsWith('### ')) {
      blocks.push(
        <h4 key={`h3-${index}`} className="text-base font-display font-bold text-white mt-4 mb-2">
          {renderInline(line.slice(4))}
        </h4>
      )
    } else if (line.startsWith('## ')) {
      blocks.push(
        <h3 key={`h2-${index}`} className="text-lg font-display font-bold text-white mt-5 mb-2">
          {renderInline(line.slice(3))}
        </h3>
      )
    } else {
      blocks.push(
        <p key={`p-${index}`} className="text-text-secondary leading-relaxed mb-3 last:mb-0">
          {renderInline(line)}
        </p>
      )
    }
  })

  flushList(lines.length)

  return <div className={className}>{blocks}</div>
}
