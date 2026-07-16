import React from 'react'
import './ui.css'

interface TableProps {
  headers: string[]
  rows: Array<string[]>
}

export default function Table({ headers, rows }: TableProps) {
  return (
    <table className="zyron-table">
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
