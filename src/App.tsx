import ChessBoard from './components/Board.tsx';
import Analysis from './components/Analysis.tsx';
import { HistoryProvider } from './contexts/History.tsx';

import styles from './app.module.css';

function App() {
	return (
		<HistoryProvider>
			<div className={styles.app}>
				<ChessBoard />
				<Analysis />
			</div>
		</HistoryProvider>
	);
}

export default App;
