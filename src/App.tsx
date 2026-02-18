import { SplatPanel } from './components/SplatPanel'
import './App.css'

function App() {
  return (
    <div
      className="splat-panel-container"
      {...{ 'enable-xr': true }}
      style={{
        ['--xr-background-material' as string]: 'translucent',
        ['--xr-back' as string]: 40,
      }}
    >
      <SplatPanel />
    </div>
  )
}

export default App
