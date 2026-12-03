'use client'

import React from 'react'
import Image from 'next/image'
import * as styles from './JourneyBar.css'

export interface JourneyStep {
  key: string
  label: string
  enabled: boolean
  completed: boolean
}

interface JourneyBarProps {
  steps: JourneyStep[]
  activeStep: string
  onStepClick: (key: string) => void
}

export function JourneyBar({ steps, activeStep, onStepClick }: JourneyBarProps) {
  return (
    <nav className={styles.container} aria-label="Booking journey">
      {steps.map((step, index) => {
        const isActive = activeStep === step.key

        const circleClass =
          isActive
            ? styles.circleActive
            : step.completed
            ? styles.circleCompleted
            : step.enabled
            ? styles.circleEnabled
            : styles.circleDisabled

        const labelClass =
          isActive
            ? styles.labelActive
            : step.enabled
            ? styles.labelEnabled
            : styles.labelDisabled

        return (
          <React.Fragment key={step.key}>
            <button
              className={styles.stepButton}
              onClick={() => step.enabled && onStepClick(step.key)}
              disabled={!step.enabled}
              aria-current={isActive ? 'step' : undefined}
              aria-label={step.label}
            >
              {step.completed && !isActive ? (
                  <Image
                    src="/icons/Green tick.svg"
                    alt="Completed"
                    width={14}
                    height={14}
                    aria-hidden="true"
                  />
                ) : (
                  <span className={circleClass} aria-hidden="true" />
                )}
              <span className={labelClass}>{step.label}</span>
            </button>
            {index < steps.length - 1 && (
              <span className={styles.connectorLine} aria-hidden="true" />
            )}
          </React.Fragment>
        )
      })}
    </nav>
  )
}
