import './Card.css'

function Card({ children, className = '', style }) {
  return <div className={`card ${className}`.trim()} style={style}>{children}</div>
}

export default Card
