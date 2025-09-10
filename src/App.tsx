import { BrowserRouter } from "react-router";
import "./App.css";
import { StreamProvider } from "./components/Stream";
import { Thread } from "./components/Thread";

function App() {
  return (
    <BrowserRouter>
      <StreamProvider>
        <Thread />
      </StreamProvider>
    </BrowserRouter>
  );
}

export default App;
