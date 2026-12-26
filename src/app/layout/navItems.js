import { AiOutlineClockCircle } from 'react-icons/ai';
import { BiHomeAlt2, BiLike, BiNews } from 'react-icons/bi';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { ImFire } from 'react-icons/im';
import { PiFilmSlate, PiLightbulbFilamentLight, PiMusicNoteBold } from 'react-icons/pi';
import { SiYoutubegaming, SiYoutubekids, SiYoutubemusic, SiYoutubestudio } from 'react-icons/si';
import { TfiWorld } from 'react-icons/tfi';
import { VscHistory } from 'react-icons/vsc';
import { explorePath } from '../../lib/urls.js';

export const MAIN_LINKS = [
  { label: 'Home', to: '/', Icon: BiHomeAlt2 },
  { label: 'Liked videos', to: '/likedvideos', Icon: BiLike },
  { label: 'History', to: '/history', Icon: VscHistory },
  { label: 'Watch later', to: '/watchlater', Icon: AiOutlineClockCircle },
];

export const EXPLORE_LINKS = [
  { label: 'Trending', Icon: ImFire },
  { label: 'Music', Icon: PiMusicNoteBold },
  { label: 'Gaming', Icon: SiYoutubegaming },
  { label: 'Movies', Icon: PiFilmSlate },
  { label: 'News', Icon: BiNews },
  { label: 'Learning', Icon: PiLightbulbFilamentLight },
].map((item) => ({ ...item, to: explorePath(item.label) }));

export const POPULAR_CHANNELS = [
  { id: 'UC3N9i_KvKZYP4F84FPIzgPQ', title: 'Akshay Saini' },
  { id: 'UCRzYN32xtBf3Yxsx5BvJWJw', title: 'Warikoo' },
  { id: 'UCIPZVAwDGa-A4ZJxCBvXRuQ', title: 'RoadsideCoder' },
];

export const YOUTUBE_LINKS = [
  { label: 'YouTube Studio', href: 'https://studio.youtube.com', Icon: SiYoutubestudio },
  { label: 'YouTube Music', href: 'https://music.youtube.com', Icon: SiYoutubemusic },
  { label: 'YouTube Kids', href: 'https://youtubekids.com', Icon: SiYoutubekids },
];

export const AUTHOR_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vijay-singh-saud/', Icon: FaLinkedin },
  { label: 'GitHub', href: 'https://github.com/vss021', Icon: FaGithub },
  { label: 'Portfolio', href: 'https://vijay-s-portfolio.vercel.app/', Icon: TfiWorld },
];
