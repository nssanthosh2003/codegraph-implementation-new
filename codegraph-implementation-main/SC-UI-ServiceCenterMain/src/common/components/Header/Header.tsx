"use client"

import { useI18n } from '@/common/contexts/i18n-context'
import { useGlobalStore } from '@/common/store/globalStore'
import { useGlobalStore as newGlobalStore, useUiLocked } from '@/common/store/store/globalStore'
import { useContext, useEffect, useState } from 'react'
import { useRouter,usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import PermissionGuard from '@/common/lib/PermissionGuard';
import * as styles from "./Header.css";
import Amadeus from "/public/Amadeus Nevio Logo.svg"
import packageJson from '../../../../package.json'
import { useDynamicTheme } from '@/common/contexts/DynamicThemeProvider';
import { Icon } from '@nevioservicecenter/design-system';
import { AlertTriangle, X } from 'lucide-react';
import { ReleaseNotes } from '@/common/components/ReleaseNotes';
import { getUserAbbreviation } from '@/common/utils/header';
import { SupportLogs } from '../SupportLogs/SupportLogs'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import UI_KEY_Translation from '@/ui-key-translation.json'

const Header = () => {
  const { data: session } = useSession();
  const { getHomeLabel, changeLanguage, currentLocale } = useI18n()
  const { startNewSearch, supportLogs } = useGlobalStore()
  const { handleNewSearchClick, uiLocked } = newGlobalStore()
  const pathname=usePathname();
  const router=useRouter()
  const [mounted, setMounted] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isExtrasDropdownOpen, setIsExtrasDropdownOpen] = useState(false)
  const [showReleaseNotes, setShowReleaseNotes] = useState(false)
  const [showWarningModal, setShowWarningModal] = useState(false)
  const { logoUrl } = useDynamicTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLanguageChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedLocale = event.target.value;
    const segments = pathname.split("/")
    if(segments[1]=="" || segments[1]=="en"||segments[1]=="fi"){
    segments[1]=selectedLocale;
    router.push(segments.join("/"))
    }
    
    else{
      segments[2]=selectedLocale
      router.push(segments.join("/"))
    }
    await changeLanguage(selectedLocale)
  }

  const handleAdminClick = () => {
    const isOnAdminPage = pathname === '/en/admin-panel'
    if(isOnAdminPage){
      router.push('/en')
    } else {
      router.push('/en/admin-panel')
    }
    setIsDropdownOpen(false)
  }

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen)
    if (isExtrasDropdownOpen) setIsExtrasDropdownOpen(false)
  }

  const toggleExtrasDropdown = () => {
    setIsExtrasDropdownOpen(!isExtrasDropdownOpen)
    if (isDropdownOpen) setIsDropdownOpen(false)
  }

  const handleReleaseNotesClick = () => {
    setShowReleaseNotes(true)
    setIsExtrasDropdownOpen(false)
    setIsDropdownOpen(false)
  }


  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setIsDropdownOpen(false)
      setIsExtrasDropdownOpen(false)
    }

    if (isDropdownOpen || isExtrasDropdownOpen) {
      document.addEventListener('click', handleClickOutside)
    }

    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [isDropdownOpen, isExtrasDropdownOpen])

  // Close release notes modal on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showReleaseNotes) {
        setShowReleaseNotes(false)
      }
    }

    if (showReleaseNotes) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden' // Prevent background scrolling
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [showReleaseNotes])

  // Prevent hydration mismatch by showing a fallback until mounted
  if (!mounted) {
    return (
      <div className={styles.header} role="banner">
        <div className={styles.leftSection}>
          <button 
            onClick={() => {
              handleNewSearchClick();
              startNewSearch();
            }}
            className={styles.logoButton}
            aria-label="Start new search - Return to homepage"
          >
            <img src={Amadeus.src} alt="Amadeus Nevio Logo" style={{height: 32}} />
          </button>
          <span className={styles.separator}>|</span>
          <span className={styles.brandName}>
            <img src={logoUrl || ''} alt="Brand Logo" style={{height: 20}} />
          </span>
        </div>
        <div className={styles.rightSection}>
          <span className={styles.environmentLabel}>
            {process.env.NEXT_PUBLIC_ENVIRONMENT}
          </span>
          <div className={styles.userButton}>
            AB
          </div>
        </div>
      </div>
    )
  }

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button 
          onClick={() => {
            if (uiLocked) return
            handleNewSearchClick();
            startNewSearch();
          }}
          className={styles.logoButton}
          aria-label="Start new search - Return to homepage"
          style={uiLocked ? { pointerEvents: 'none', opacity: 0.5 } : undefined}
        >
          <img src={Amadeus.src} alt="Amadeus Nevio Logo" style={{height: 32}} />
        </button>
        <span className={styles.separator}>|</span>
        <span className={styles.brandName}>
          <img src={logoUrl || ''} alt="Brand Logo" style={{height: 20}} />
        </span>
      </div>
      <div className={styles.rightSection}>
        {/* <div className={styles.userMenuContainer}>
          <button 
            onClick={(e) => {
              if (uiLocked) return
              e.stopPropagation()
              toggleExtrasDropdown()
            }}
            aria-label="Open extras menu"
            className='menuIcon'
            disabled={uiLocked}
            style={uiLocked ? { opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' } : undefined}
          >
            <Icon variant="headerextras" size="medium" color="rgb(255, 255, 255)"/>
          </button>
          {isExtrasDropdownOpen && (
            <div className={styles.dropdown}>
              <div className={styles.dropdownItem}>
                <button 
                  className={styles.dropdownButton}
                  // onClick={handleReleaseNotesClick}
                  aria-label="View release notes and version history"
                >
                  Release Notes
                </button>
              </div>
              <div className={styles.divider}/>
              <div className={styles.dropdownItem}>
                <button 
                  className={styles.dropdownButton}
                  aria-label="View third party notices"
                >
                  Third Party Notice
                </button>
              </div>
            </div>
          )}
        </div> */}
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={UI_KEY_Translation.features?.external || 'external'}
          componentUI_ID={UI_KEY_Translation.components?.externalNavBarArdWeb || 'external.nav_bar.ard_web'}
          defaultVisible={true}
          defaultEnable={true}
        >
          <a 
            href={uiLocked ? undefined : `${process.env.NEXT_PUBLIC_ARD_BASE_URL}?SITE=${process.env.NEXT_PUBLIC_ARD_SITE}&LANGUAGE=${process.env.NEXT_PUBLIC_LANGUAGE}&MARKETS=${process.env.NEXT_PUBLIC_MARKETS}&action=${process.env.NEXT_PUBLIC_ACTION}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.ardWebHomeLink}
            aria-label="Open ARD in new tab"
            style={uiLocked ? { pointerEvents: 'none', opacity: 0.5 } : undefined}
            data-track-click="Header_ARD"
        >
            <Icon variant="home" size="small" color="white"/>
            ARD
          </a>
        </ComponentVisibilityWrapper>
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={UI_KEY_Translation.features?.external || 'external'}
          componentUI_ID={UI_KEY_Translation.components?.externalNavBarCockpit || 'external.nav_bar.cockpit'}
          defaultVisible={true}
          defaultEnable={true}
        >
          <a
            href={uiLocked ? undefined : process.env.NEXT_PUBLIC_COCKPIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.cockpitLink}
            aria-label="Open Cockpit in new tab"
            style={uiLocked ? { pointerEvents: 'none', opacity: 0.5 } : undefined}
          >
            <Icon variant="cockpit" size="small" color="white"/>
            Cockpit
          </a>
        </ComponentVisibilityWrapper>
        <button
          onClick={() => !uiLocked && supportLogs && setShowWarningModal(true)}
          style={{ background: 'none', border: 'none', padding: 0, cursor: (supportLogs && !uiLocked) ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', opacity: (supportLogs && !uiLocked) ? 1 : 0.3 }}
          aria-label="Open warning"
          disabled={!supportLogs || uiLocked}
         
        >
          <AlertTriangle style={{ width: '1.5rem', height: '1.5rem', fill: '#FF8838', stroke: '#1B2A4A', strokeWidth: 2, flexShrink: 0, border: 'none', outline: 'none' }} />
        </button>
        <div className={styles.userMenuContainer}>
          <button 
            onClick={(e) => {
              if (uiLocked) return
              e.stopPropagation()
              toggleDropdown()
            }}
            className={styles.userButton}
            aria-label="Open user menu"
            disabled={uiLocked}
          >
            {getUserAbbreviation(session?.user?.name ?? 'User')}
          </button>
          {isDropdownOpen && (
            <div className={styles.dropdown}>
              {/* <PermissionGuard permission='AdminPanel'> */}
              <div className={styles.dropdownItem}>
                <span className={styles.user}>
                  <span className={styles.userIcon}>
                    {getUserAbbreviation(session?.user?.name ?? 'User')}
                  </span>
                  {session?.user?.name || 'User'}
                </span>
                <span>{session?.officeId || 'Unknown Office'}</span>
              </div>
              <div className={styles.divider}/>
              <div className={styles.dropdownItem}>
                <ComponentVisibilityWrapper
                  type="component"
                  featureUI_ID={UI_KEY_Translation.features?.adminConsole || 'admin_console'}
                  componentUI_ID={UI_KEY_Translation.features?.adminConsole || 'admin_console'}
                  defaultVisible={true}
                  defaultEnable={true}
                >
                  <button 
                    onClick={handleAdminClick} 
                    className={styles.dropdownButton}
                    aria-label={(pathname.startsWith('/en/admin-panel')) ? "Navigate to home page" : "Navigate to admin portal"}
                  >
                    {(pathname.startsWith('/en/admin-panel')) ? "Home" : "Admin Portal"}
                  </button>
                  <div className={styles.divider}/>
                </ComponentVisibilityWrapper>
              </div>
              
              <div className={styles.dropdownItem}>
                <button 
                  className={styles.dropdownButton} 
                  disabled={false}
                  aria-label="Sign out"
                  onClick={() => {
                    console.log("🚪 Logging out user")
                    window.location.href = "/auth/signout"
                  }}
                >
                  Sign-out
                </button>
              </div>
              <div className={styles.divider}/>
              {/* Environment and Version Info */}
              <div className={styles.dropdownItem}>
                {/* <span className={styles.versionInfo}>{process.env.NEXT_PUBLIC_ENVIRONMENT} {packageJson.version}</span> */}
                  <span className={styles.versionInfo}>v{packageJson.version}</span>
              </div>
              {/* </PermissionGuard> */}
              {/* <button 
                onClick={ async ()=> await signOut({ callbackUrl: '/login' })}
                className={styles.dropdownButton}
              >
                Sign Out
              </button> */}
            </div>
          )}
        </div>
      </div>
      
     
      {/* Warning Modal */}
      {showWarningModal && (
        <div className={styles.warningOverlay}>
          <div className={styles.warningModalContainer}>
            <SupportLogs supportLogs={supportLogs} onClose={()=>{setShowWarningModal(false)}}/>
          </div>
        </div>
      )}

      {/* Release Notes Modal */}
      {showReleaseNotes && (
        <div 
          className={styles.modalOverlay}
          onClick={(e) => {
            // Close modal when clicking on backdrop
            if (e.target === e.currentTarget) {
              setShowReleaseNotes(false)
            }
          }}
        >
          <div 
            className={styles.modalContainer}
            onClick={(e) => e.stopPropagation()}
          >
            <ReleaseNotes
              baseUrl="/releases"
              showCloseButton={true}
              onClose={() => setShowReleaseNotes(false)}
            />
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
