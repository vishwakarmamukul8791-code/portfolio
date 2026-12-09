import { leetcodeUrl } from '../data/profile'
import './Contact.css'

export default function Contact() {
  return (
    <footer id="contact" className="section contact">
      <div className="container">
        <p className="eyebrow">Contact</p><h2>Get in touch.</h2>
        <p className="contact-copy">I’m open to AI/ML and Generative AI engineering roles.</p>
        <a className="contact-mail" href="mailto:vishwakarmamukul8791@gmail.com">vishwakarmamukul8791@gmail.com ↗</a>
        <div className="contact-footer">
          <div><a href="https://github.com/vishwakarmamukul8791-code">GitHub ↗</a><a href="https://www.linkedin.com/in/mukul-s-8s677/">LinkedIn ↗</a><a href={leetcodeUrl}>LeetCode ↗</a></div>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  )
}
