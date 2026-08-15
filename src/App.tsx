import { Person } from './assets/Person'
import { UserProvider } from './UserContextProvider'

function App() {

  return (
    <UserProvider>
      <Person name={"Chamod"} age={30} isMarried={false}/>{""}
      <Person name={"Samajith"} age={2} isMarried={true}/>{""}
    </UserProvider>
  )
}

export default App
