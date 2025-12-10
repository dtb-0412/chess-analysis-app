import { useState, useEffect } from 'react';
import { useHistory } from '../../contexts/History';

import styles from './Analysis.module.css';

const Analysis = () => {
	const [historyState, historyDispatch] = useHistory();

	return (
		<div className={styles.container}>
			<div className={styles.analysis}>
				<div className={styles.engine}></div>
				<div className={styles.moves}></div>
			</div>
			<div className={styles.buttons}></div>
		</div>
	);
};

{/* Theme Controls */}
			// <div style={{ padding: '16px', backgroundColor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
			// 	<div style={{ marginBottom: '12px' }}>
			// 		<label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
			// 			Board Theme:
			// 		</label>
			// 		<select
			// 			value={boardTheme}
			// 			onChange={(e) => {
			// 				const newTheme = e.target.value as BoardTheme;
			// 				setBoardTheme(newTheme);
			// 				applyBoardTheme(newTheme);
			// 			}}
			// 			style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
			// 		>
			// 			{BOARD_THEMES.map((theme) => (
			// 				<option key={theme} value={theme}>
			// 					{theme.charAt(0).toUpperCase() + theme.slice(1).replace(/_/g, ' ')}
			// 				</option>
			// 			))}
			// 		</select>
			// 	</div>

			// 	<div>
			// 		<label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
			// 			Piece Theme:
			// 		</label>
			// 		<select
			// 			value={pieceTheme}
			// 			onChange={(e) => {
			// 				const newTheme = e.target.value as PieceTheme;
			// 				setPieceTheme(newTheme);
			// 				applyPieceTheme(newTheme);
			// 			}}
			// 			style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
			// 		>
			// 			{PIECE_THEMES.map((theme) => (
			// 				<option key={theme} value={theme}>
			// 					{theme}
			// 				</option>
			// 			))}
			// 		</select>
			// 	</div>
			// </div>

export default Analysis;
