"use client"

import React, { useState, useEffect } from 'react'
import * as styles from './ReleaseNotes.css'
import { 
  fetchAllAvailableReleaseNotes,
  type ReleaseNotesData,
  type ReleaseSection,
  type ReleaseItem,
  type FeatureCategory,
  type FeatureItem
} from '@/common/utils/releaseNotesParser'

/**
 * Props for the ReleaseNotes component
 */
export interface ReleaseNotesProps {
  /** Show close button */
  showCloseButton?: boolean
  /** Close handler */
  onClose?: () => void
  /** Base URL (optional, kept for compatibility) */
  baseUrl?: string
}

/**
 * ReleaseNotes Component - uses real release notes data
 */
export function ReleaseNotes({
  showCloseButton = false,
  onClose,
  baseUrl = '/releases'
}: ReleaseNotesProps) {
  const [releaseData, setReleaseData] = useState<ReleaseNotesData[]>([])
  const [currentRelease, setCurrentRelease] = useState<ReleaseNotesData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadReleaseNotes()
  }, [])

  const loadReleaseNotes = async () => {
    try {
      // Use utility function to fetch and parse all release notes
      const allReleaseNotes = await fetchAllAvailableReleaseNotes(baseUrl)
      setReleaseData(allReleaseNotes)
      
      // Set the latest release as current (first in the array)
      if (allReleaseNotes.length > 0) {
        setCurrentRelease(allReleaseNotes[0])
      }
    } catch (error) {
      console.error('Error loading release notes:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading release notes...</div>
      </div>
    )
  }

  if (!currentRelease) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>No release notes available</div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      {/* Close Button */}
      {showCloseButton && onClose && (
        <button
          onClick={onClose}
          className={styles.closeButton}
          aria-label="Close release notes"
        >
          ×
        </button>
      )}
      
      <div className={styles.layout}>
        {/* Left Sidebar - Version Tabs */}
        <div className={styles.sidebar}>
          {releaseData.map((release, index) => (
            <div 
              key={release.version}
              className={`${styles.versionTab} ${release.version === currentRelease.version ? styles.activeTab : ''}`}
              onClick={() => setCurrentRelease(release)}
            >
              Version {release.version}
            </div>
          ))}
        </div>
        
        {/* Right Content Area */}
        <div className={styles.contentArea}>
          {/* Title */}
          <h1 className={styles.title}>Release Notes</h1>
          
          {/* Version Info */}
          <div className={styles.versionInfo}>
            <h2 className={styles.versionTitle}>Version {currentRelease.version}</h2>
            <p className={styles.versionDate}>
              {currentRelease.releaseType} release. Released on {currentRelease.releaseDate}
            </p>
          </div>
          
          {/* Release Notes Sections */}
          <div className={styles.sectionsContainer}>
            {currentRelease.sections.map((section: ReleaseSection, index: number) => (
              <div key={index} className={styles.section}>
                <h3 className={styles.sectionTitle}>
                  {section.emoji && <span className={styles.sectionEmoji}>{section.emoji}</span>}
                  {section.title}
                </h3>
                
                {/* Feature Availability Section - Split View */}
                {section.categories && section.categories.length > 0 ? (
                  <div className={styles.featureAvailabilityContainer}>
                    {section.categories.map((category, categoryIndex) => (
                      <div key={categoryIndex} className={styles.featureCategory}>
                        <div className={styles.categoryHeader}>
                          <span className={styles.categoryEmoji}>{category.emoji}</span>
                          <span>{category.name}</span>
                        </div>
                        <div className={styles.featureList}>
                          {category.features.map((feature, featureIndex) => (
                            <div key={featureIndex} className={styles.availabilityFeature}>
                              <span 
                                className={`${styles.featureIcon} ${feature.availability === 'available' ? styles.availableFeature : styles.redirectFeature}`}
                              >
                                {feature.icon}
                              </span>
                              <div className={styles.featureContent}>
                                <span 
                                  className={`${styles.featureName} ${feature.availability === 'redirect' ? styles.redirectFeature : ''}`}
                                  onClick={feature.availability === 'redirect' ? () => console.log('Redirect to ARD Web') : undefined}
                                >
                                  {feature.name}:
                                </span>
                                <span className={styles.featureDescription}> {feature.description}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Regular Section Items */  
                  <div className={styles.sectionItems}>
                    {section.items.map((item: ReleaseItem, itemIndex: number) => (
                      <div key={itemIndex} className={styles.featureItem}>
                        <div className={styles.featureDot}>•</div>
                        <div>
                          <span className={styles.featureName}>{item.name}:</span>
                          <span className={styles.featureDescription}> {item.description}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}