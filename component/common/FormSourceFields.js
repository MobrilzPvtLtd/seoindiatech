import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { SOURCE_FIELDS, collectFormSource } from '@/utils/formSource'

export default function FormSourceFields({ formName }) {
  const router = useRouter()
  const [source, setSource] = useState(null)

  useEffect(() => {
    setSource(collectFormSource(formName))
  }, [formName, router.asPath])

  if (!source) return null

  return (
    <div hidden aria-hidden="true">
      {SOURCE_FIELDS.map(([key, name]) => (
        <input
          key={name}
          type="hidden"
          name={name}
          value={source[key] || ''}
          autoComplete="off"
          tabIndex={-1}
          readOnly
        />
      ))}
    </div>
  )
}
