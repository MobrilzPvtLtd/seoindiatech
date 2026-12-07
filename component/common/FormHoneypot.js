import { HONEYPOT_FIELD } from '@/utils/formSubmit'

export default function FormHoneypot() {
  return (
    <div className="absolute left-[-9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
      <label htmlFor={HONEYPOT_FIELD}>Company website</label>
      <input
        type="text"
        id={HONEYPOT_FIELD}
        name={HONEYPOT_FIELD}
        defaultValue=""
        tabIndex={-1}
        autoComplete="off"
      />
    </div>
  )
}