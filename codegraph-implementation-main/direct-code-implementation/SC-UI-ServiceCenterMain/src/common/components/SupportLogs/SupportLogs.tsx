import { useI18n } from "@/common/contexts/i18n-context";
import { Card, Icon, Toaster } from "@nevioservicecenter/design-system";
import type { SupportLogs } from "./SupportLogs.model";
import * as styles from "./SupportLogs.css";
import { useState } from "react";

interface SupportLogsModel {
  supportLogs: SupportLogs;
  onClose: () => void;
}

export function SupportLogs({ supportLogs, onClose }: SupportLogsModel) {
  const { getHomeLabel } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      // Access the native browser clipboard API
      setCopied(false);
      await navigator.clipboard.writeText(
        document.getElementById("SupportLogs").innerText
      );
      setCopied(true);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <Card
      variant="default"
      size="medium"
      header={
        <div className={styles.header}>
          <span className={styles.headerText}>
            {getHomeLabel("support_logs", "Support Logs")}
            <button
              onClick={() => {
                handleCopy();
              }}
            >
              <Icon variant="copy" />
            </button>
          </span>
          <button
            onClick={(event) => {
              event.stopPropagation();
              onClose();
            }}
            aria-label="Close support logs"
          >
            <Icon variant="closeblack" />
          </button>
        </div>
      }
    >
      <Toaster
        variant="success"
        content="Copied successfully"
        timer={1000}
        showToaster={copied}
        onClose={() => {
          setCopied(false);
        }}
      />
      <div id="SupportLogs">
        <div className={styles.traceId}>
          <span>Trace Id: </span>
          <span>{supportLogs.traceId}</span>
        </div>
        {supportLogs.errors && (
          <div>
            <span className={styles.errorHeader}>Errors</span>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Ama Request Id</th>
                  <th>Message</th>
                </tr>
                </thead>
                <tbody>
                {supportLogs.errors.map((error) => (
                  <tr>
                    <td>{error.timestamp}</td>
                    <td>{error.requestId}</td>
                    <td>{error.message}</td>
                  </tr>
                ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      <span className={styles.info}>
        Use the Copy button to copy the logs and share them with the
        administrator for further investigation.
      </span>
    </Card>
  );
}
