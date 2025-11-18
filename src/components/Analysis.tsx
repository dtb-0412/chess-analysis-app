import { useState, useEffect } from 'react';
import { useHistory } from '../contexts/History';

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

export default Analysis;
