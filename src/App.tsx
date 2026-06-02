import React from "react";
import "./App.css";
import CanvasArea from "./components/CanvasArea";
import Header from "./components/Header";
import PlaybackBar from "./components/PlaybackBar";
import Sidebar from "./components/Sidebar";
import Toast from "./components/Toast";
import { ConverterProvider } from "./context/ConverterProvider";

const App: React.FC = () => {
  return (
    <ConverterProvider>
      <div className="App">
        <Header />
        <div className="workspace">
          <CanvasArea />
          <Sidebar />
        </div>
        <PlaybackBar />
        <Toast />
      </div>
    </ConverterProvider>
  );
};

export default App;
