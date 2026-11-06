import Header2 from './iylc/Header2';
import HeroSection2 from './iylc/HeroSection2';
import AboutSection2 from './iylc/AboutSection2';
import AudienceSection2 from './iylc/AudienceSection2';
import SheetStack from './iylc/SheetStack';
import SpeakersSection2 from './iylc/SpeakersSection2';
import ScheduleSection2 from './iylc/ScheduleSection2';
import MerchSection2 from './iylc/MerchSection2';
import GallerySection2 from './iylc/GallerySection2';
import InvolvedSection2 from './iylc/InvolvedSection2';
import SeatSection2 from './iylc/SeatSection2';
import Footer2 from './iylc/Footer2';
import RegistrationModal2 from './iylc/RegistrationModal2';
import SmoothScroll from './iylc/SmoothScroll';

export default function ConferencePage() {
  return (
    // overflow-x-clip (not overflow-hidden) so the sticky hero inside SheetStack still works.
    <main className="overflow-x-clip">
      <SmoothScroll />
      <RegistrationModal2 />
      <Header2 />
      <SheetStack>
        <HeroSection2 />
        <AboutSection2 />
      </SheetStack>
      <AudienceSection2 />
      <SpeakersSection2 />
      <ScheduleSection2 />
      <MerchSection2 />
      <GallerySection2 />
      <InvolvedSection2 />
      <SeatSection2 />
      <Footer2 />
    </main>
  );
}
