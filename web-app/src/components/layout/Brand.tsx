import {ScanLine} from 'lucide-react'
import {Link} from 'react-router-dom'
export function Brand({to='/',small=false}:{to?:string;small?:boolean}){return <Link to={to} className="brand" aria-label="ALNet home"><span className="brand-mark"><ScanLine size={21}/></span>{!small&&<span>ALNet</span>}</Link>}
