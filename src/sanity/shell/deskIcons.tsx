// Foundation, edit with care
// =============================================================================
// Line icons for the Content lists (Auburn only, 2026-12-12)
// =============================================================================
// The sidebar and the phone menu draw with @sanity/icons line icons, so the
// navigation rows in the Content lists (src/sanity/structure.ts) use the same
// family. Only the list rows change: document thumbnails, field groups and the
// rest of the Studio keep Auburn's illustrated art (brandIconArt.tsx, through
// the PORTABLE brandIcons.tsx, which this file does not touch).
//
// deskBrandIcon(key) and deskTypeIcon(type) take the same keys as brandIcon()
// and typeIcon(). A key with no line icon here falls back: types to a plain
// page icon, meanings to the illustrated art.
//
// Each icon is imported from its own path (@sanity/icons/Bolt): the package
// root exports none of them in this version.
// =============================================================================

import type { ComponentType } from 'react';
import { BellIcon } from '@sanity/icons/Bell';
import { BlockElementIcon } from '@sanity/icons/BlockElement';
import { BookIcon } from '@sanity/icons/Book';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { CogIcon } from '@sanity/icons/Cog';
import { ColorWheelIcon } from '@sanity/icons/ColorWheel';
import { CommentIcon } from '@sanity/icons/Comment';
import { DocumentTextIcon } from '@sanity/icons/DocumentText';
import { DocumentsIcon } from '@sanity/icons/Documents';
import { DownloadIcon } from '@sanity/icons/Download';
import { EditIcon } from '@sanity/icons/Edit';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { FolderIcon } from '@sanity/icons/Folder';
import { HelpCircleIcon } from '@sanity/icons/HelpCircle';
import { HomeIcon } from '@sanity/icons/Home';
import { InboxIcon } from '@sanity/icons/Inbox';
import { InfoOutlineIcon } from '@sanity/icons/InfoOutline';
import { LinkIcon } from '@sanity/icons/Link';
import { LockIcon } from '@sanity/icons/Lock';
import { MicrophoneIcon } from '@sanity/icons/Microphone';
import { StackIcon } from '@sanity/icons/Stack';
import { TagIcon } from '@sanity/icons/Tag';
import { TransferIcon } from '@sanity/icons/Transfer';
import { TrashIcon } from '@sanity/icons/Trash';
import { UserIcon } from '@sanity/icons/User';
import { UsersIcon } from '@sanity/icons/Users';
import { brandIcon, type BrandIcon } from '../brandIcons';
import type { BrandIconKey } from '../../lib/studio-icons';

type Icon = ComponentType;

/** Meanings used by structure.ts (brandIcon keys). */
const BRAND_LINE: Partial<Record<string, Icon>> = {
  times: HomeIcon, // Our church at a glance
  brandKit: ColorWheelIcon,
  pages: DocumentsIcon,
  content: InboxIcon, // Questions, notices and forms
  guide: BookIcon, // "Start here" rows
  journal: EditIcon, // News and notes
  trash: TrashIcon,
};

/** Document types used by structure.ts (typeIcon keys). */
const TYPE_LINE: Partial<Record<string, Icon>> = {
  siteSettings: CogIcon,
  aboutPage: InfoOutlineIcon,
  sermonsPage: MicrophoneIcon,
  page: DocumentTextIcon,
  privatePage: LockIcon,
  sectionPreset: BlockElementIcon,
  redirect: TransferIcon,
  shortLink: LinkIcon,
  faqCategory: FolderIcon,
  faqItem: HelpCircleIcon,
  announcement: BellIcon,
  popup: CommentIcon,
  form: EnvelopeIcon,
  newsletter: EnvelopeIcon,
  event: CalendarIcon,
  sermon: MicrophoneIcon,
  sermonSeries: StackIcon,
  person: UserIcon,
  personGroup: UsersIcon,
  download: DownloadIcon,
  journalEntry: EditIcon,
  journalCategory: TagIcon,
};

/** The list-row icon for a meaning: a line icon, else the illustrated art. */
export function deskBrandIcon(key: BrandIconKey): BrandIcon {
  return (BRAND_LINE[key] as BrandIcon | undefined) ?? brandIcon(key);
}

/** The list-row icon for a document type: a line icon, else a plain page. */
export function deskTypeIcon(type: string): BrandIcon {
  return (TYPE_LINE[type] ?? DocumentTextIcon) as BrandIcon;
}
