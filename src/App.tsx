import { auth } from './services/firebase'

function App() {
  return <h1>Proyecto: {auth.app.options.projectId}</h1>
}

export default App
