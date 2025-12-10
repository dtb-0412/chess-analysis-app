import ChessBoard from './components/Board/Board.tsx';
import Analysis from './components/Analysis/Analysis.tsx';
import Evaluation from './components/Evaluation/Evaluation.tsx';

import { HistoryProvider } from './contexts/History.tsx';

import styles from './app.module.css';

function App() {
	return (
		<HistoryProvider>
			<div className={styles.app}>
				<div className={styles.text}>
					<p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. Amet illum, eum totam molestias id quas maiores atque ipsam minima quisquam cupiditate aut tenetur architecto voluptatem omnis sint culpa repellat corporis.</p>
					<p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Libero quas officia sint, aut modi eligendi blanditiis eos asperiores, consectetur veniam ut a laborum tempora odit voluptatibus impedit! Consequuntur, aperiam animi!</p>
					<p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius saepe at minus. Nostrum perspiciatis ducimus, ratione facilis itaque harum sequi saepe repudiandae ad quisquam, recusandae reprehenderit maiores, quis quas ut.</p>
				</div>
				<ChessBoard />
				<Evaluation />
				<Analysis />
			</div>
		</HistoryProvider>
	);
}

export default App;
