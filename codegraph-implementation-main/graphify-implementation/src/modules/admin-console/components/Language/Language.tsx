"use client";

import React from 'react';
import { Icon, SearchInput, Button } from '@nevioservicecenter/design-system';
import {container,
  preferredLanguageHeading,
  languageContentArea,
  languageContentaretwo,
  languageRow,
  languageRowNoBorder,
  languageSectionTitle,
  languageSectionDesc,
  languageValue,
  addLanguageButton,
  searchInputWrapper,
  searchIcon,
  searchInput,
  languageGrid,
  languageCard,
  languageCardSelected,
  flagIcon,
  languageTextCol,
  languageName,
  countryName,
  checkmarkCircle
} from './Language.css';
import { useState } from 'react';

interface LanguageProps {
  airlinecode: string;
}


// Placeholder language data
const LANGUAGES = [
  {
    code: 'en-US',
    language: 'English',
    country: 'United States',
    flag: 'https://flagcdn.com/us.svg',
  },
  {
    code: 'sv-FI',
    language: 'Swedish',
    country: 'Finland',
    flag: 'https://flagcdn.com/fi.svg',
  },
  {
    code: 'fi-FI',
    language: 'Finnish',
    country: 'Finland',
    flag: 'https://flagcdn.com/fi.svg',
  },
  {
    code: 'en-GB',
    language: 'English',
    country: 'United Kingdom',
    flag: 'https://flagcdn.com/gb.svg',
  },
  {
    code: 'en-IN',
    language: 'English',
    country: 'India',
    flag: 'https://flagcdn.com/in.svg',
  },
  {
    code: 'ms-SG',
    language: 'Malay',
    country: 'Singapore',
    flag: 'https://flagcdn.com/sg.svg',
  },
  {
    code: 'sv-SE',
    language: 'Swedish',
    country: 'Sweden',
    flag: 'https://flagcdn.com/se.svg',
  },
  {
    code: 'de-DE',
    language: 'German',
    country: 'Germany',
    flag: 'https://flagcdn.com/de.svg',
  },
];

const DEFAULT_LANGUAGE = LANGUAGES[0];

const Language: React.FC<LanguageProps> = ({ airlinecode }) => {
  const [selected, setSelected] = useState(DEFAULT_LANGUAGE.code);
  const [search, setSearch] = useState('');

  const filtered = LANGUAGES.filter(
    l =>
      l.language.toLowerCase().includes(search.toLowerCase()) ||
      l.country.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={container}>
      <div className={preferredLanguageHeading}>Preferred Language</div>
      <div className={languageContentArea}>
      {/* Default Language Row */}
      <div className={languageRow}>
        <div>
          <div className={languageSectionTitle}>Default Language</div>
          <div className={languageSectionDesc}>
            This language is used to display menus, settings, alerts, and other text
          </div>
        </div>
        <div className={languageValue}>
          {DEFAULT_LANGUAGE.language} ({DEFAULT_LANGUAGE.country})
        </div>
      
      </div>
      </div>
      <div className={languageContentaretwo}>
     

      {/* Choose a Language Row */}
      <div className={languageRowNoBorder} >
        <div>
          <div className={languageSectionTitle}>Choose a Language</div>
          <div className={languageSectionDesc}>
            The language you choosen is used to display menus, settings, alerts, and other text
          </div>
        </div>
      <div>
         <Button variant="primary" size="large" onClick={() => {}}>Add Language</Button>
      </div>
         

      </div>

      {/* Search Input with icon */}
      <div style={{ position: 'relative', width: '662px', marginTop: '-5px' }}>
        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', zIndex: 1, pointerEvents: 'none' }}>
          <Icon variant="search" size="large" color="#6B7280" />
        </div>
        <SearchInput
          placeholder="Search Language"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '662px', height: '36px', paddingLeft: '40px' }}
        />
      </div>

      {/* Language Grid */}
      <div className={languageGrid}>
        {filtered.map(lang => (
          <div
            key={lang.code}
            className={selected === lang.code ? languageCardSelected : languageCard}
            onClick={() => setSelected(lang.code)}
            tabIndex={0}
            aria-label={`Select ${lang.language} (${lang.country})`}
            role="button"
            
          >
            <img src={lang.flag} alt="" className={flagIcon} />
            <div className={languageTextCol}>
              <span className={languageName}>{lang.language}</span>
              <span className={countryName}>{lang.country}</span>
            </div>
            {selected === lang.code && (
              <span className={checkmarkCircle}>
                <Icon variant="checksmall" size="medium" color="#0C66E1" />
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
    </div>
  );
};

export default Language;