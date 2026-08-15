import { Person, Countries } from './assets/Person'
import { UserProvider } from './UserContextProvider'

function App() {

  return (
    <UserProvider>
      <Person name={"Chamod"} age={30} isMarried={false} country={Countries.Australia}/>{""}
      <Person name={"Samajith"} age={2} isMarried={true} country={Countries.America}/>{""}
    </UserProvider>
  )
}

export default App
