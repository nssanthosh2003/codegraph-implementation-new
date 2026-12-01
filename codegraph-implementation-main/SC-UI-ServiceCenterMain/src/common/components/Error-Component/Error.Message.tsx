import { Button } from "@nevioservicecenter/design-system";
import { ApiCallType } from "@/common/constants/global.constants";
import * as styles from "./error.message.css";
import { Icon } from "@nevioservicecenter/design-system";

interface ErrorMessageProps {
	apiCallType: ApiCallType;
	onRetry: () => void;
}

export default function ErrorMessage({ apiCallType, onRetry }: ErrorMessageProps) {
	return (
		<section className={styles.container} role="alert">
            <span className={styles.errorIcon}>
                <Icon variant="errortwo" />
            </span>
			<h2 className={styles.heading}>We Couldn&apos;t fetch the {apiCallType} details</h2>
			<p className={styles.description}>
				This is due to an issue on our end. Our technical support was notified. so they can take action if the issue reoccurs. Please reload this page or try again.
			</p>
			<Button variant="primary" size="medium" onClick={onRetry}>
				Try Again
			</Button>
		</section>
	);
}
