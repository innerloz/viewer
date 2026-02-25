import { ThreeScene } from './components/ThreeScene';
import './App.css';

const palette = [
  { name: 'Coral', hex: '#ff6b6b' },
  { name: 'Mango', hex: '#ff9f43' },
  { name: 'Sun', hex: '#feca57' },
  { name: 'Mint', hex: '#1dd1a1' },
  { name: 'Sky', hex: '#0abde3' },
  { name: 'Violet', hex: '#5f27cd' },
  { name: 'Rose', hex: '#ee5a6f' },
  { name: 'Indigo', hex: '#341f97' },
];

function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>Prism Cube Viewer</h1>
        <p>Animated rainbow cubes with a brighter, bolder interface.</p>
        <div className="palette" aria-label="Color palette preview">
          {palette.map((color) => (
            <span
              key={color.name}
              className="swatch"
              style={{ backgroundColor: color.hex }}
              title={`${color.name} ${color.hex}`}
            />
          ))}
        </div>
      </header>
      <main className="scene-container">
        <ThreeScene />
        <div className="scene-overlay">Color motion enabled</div>
      </main>
    </div>
  );
}

export default App;

