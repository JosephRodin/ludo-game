'use client'

export default function EmailSignupForm() {
  return (
    <form
      className="signup-form"
      onSubmit={(e) => {
        // Not wired to an email service yet — see project notes.
        e.preventDefault()
      }}
    >
      <input type="email" name="email" placeholder="Your email address" required />
      <button type="submit">Notify Me</button>
      <div className="signup-fine">Unsubscribe anytime.</div>
    </form>
  )
}
