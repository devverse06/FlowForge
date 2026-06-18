import Image from "next/image";
import Navbar from "@/components/global/navbar";
import { ContainerScroll } from "@/components/global/container-scroll-animation";
import { Button } from "@/components/ui/button";
import { InfiniteMovingCards } from "@/components/global/infinite-moving-cards";
import { clients, products } from "@/lib/constant";
import { EvervaultCard, Icon } from "../../evervault-card";
import { FlipWords } from "@/components/ui/flip-words";
import { HeroParallax } from "@/components/global/connect-parallax";
import { LampComponent } from "@/components/global/lamp";
import { CheckIcon } from "lucide-react";
import { CardBody, CardContainer, CardItem } from "@/components/global/3d-card";

interface Card {
  letter: string;
  description: string;
}

export default function Home() {
  const words = ["emails", "slack messages", "notion tasks", "workflows"];

  const cards: Card[] = [
    { letter: "z", description: "Automate workflows seamlessly" },
    { letter: "y", description: "Connect your favorite apps" },
    { letter: "n", description: "Save time and effort" },
    { letter: "k", description: "Scale your productivity" },
  ];
  return (
    <div className="flex min-h-screen items-center justify-center bg-black font-sans">
      <main className="flex min-h-screen w-full max-w-full flex-col items-center py-16 px-8 bg-black sm:items-start">
        <Navbar />
        <section className="h-[80vh] w-full bg-neutral-950 rounded-md overflow-visible relative flex flex-col items-center antialiased mb-20">
          <div className="flex flex-col mt-[-100px] md:mt-[-50px]">
            <ContainerScroll
              titleComponent={
                <div className="flex items-center justify-center flex-col">
                  <Button
                    size={"lg"}
                    className="p-8 mb-10 md:mb-0 text-2xl w-full sm:w-fit border-t-2 rounded-full border-[#4D4D4D] bg-[#1F1F1F] hover:bg-white group transition-all flex items-center justify-center gap-4 hover:shadow-xl hover:shadow-neutral-500 duration-500"
                  >
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-neutral-500 to-neutral-600  md:text-center font-sans group-hover:bg-gradient-to-r group-hover:from-black goup-hover:to-black">
                      start for free today
                    </span>
                  </Button>
                  <h1 className="text-5xl md:text-6xl bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-600 font-sans font-bold">
                    simpler automation{" "}
                    <span className="block mt-2">with zynk</span>
                  </h1>
                </div>
              }
            />
          </div>
          {/* </div> */}
        </section>

        {/* <InfiniteMovingCards
          className="md:mt-[18rem] mt-[-100px]"
          items={clients}
          direction="right"
          speed="slow"
        /> */}
        {/* <section className="w-full mt-[40vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4">
            {cards.map((card, index) => (
              <div
                key={index}
                className="flex flex-col items-center w-full relative h-[200px] overflow-hidden"
              >
                <EvervaultCard text={card.letter} />
              </div>
            ))}
          </div>
        </section> */}

        {/* <section className="w-full flex justify-center items-center py-20 bg-black min-h-[300px] ">
          <div className="text-3xl md:text-5xl mx-auto font-normal text-center px-4 flex flex-wrap justify-center items-center gap-3">
            <span className="text-neutral-400">automate</span>
            <FlipWords words={words} className="text-white font-semibold" />
            <span className="text-neutral-400">with zynk</span>
          </div>
        </section> */}

        <section className="w-full mt-20">
          <HeroParallax products={products} />
        </section>
        <section className="w-full ">
          <LampComponent />
          <div className="flex flex-wrap items-center justify-center flex-col md:flex-row gap-8 -mt-72">
            <CardContainer className="inter-var ">
              <CardBody className="bg-gray-50 relative group/card  dark:hover:shadow-2xl dark:hover:shadow-neutral-500/[0.1] dark:bg-black dark:border-white/[0.2] border-black/[0.1] w-full md:!w-[350px] h-auto rounded-xl p-6 border">
                <CardItem
                  translateZ="50"
                  className="text-xl font-bold text-neutral-600 dark:text-white "
                >
                  starter
                  <h2 className="text-6xl ">₹0</h2>
                </CardItem>

                <CardItem
                  translateZ="60"
                  className="text-neutral-500 text-sm max-w-sm mt-2 dark:text-neutral-300"
                >
                  get a glimpse of what zynk can do. just a heads up {"you'll"}{" "}
                  never leave us after this!
                  <ul className="my-4 flex flex-col gap-2">
                    <li className="flex items-center gap-2">
                      <CheckIcon />3 free automations
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon />
                      100 tasks per month
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon />
                      two-step actions
                    </li>
                  </ul>
                </CardItem>
                <div className="flex justify-between items-center mt-8">
                  <CardItem
                    translateZ={20}
                    as="button"
                    className="px-4 py-2 rounded-xl text-xs font-normal dark:text-white"
                  >
                    try now →
                  </CardItem>
                  <CardItem
                    translateZ={20}
                    as="button"
                    className="px-4 py-2 rounded-xl bg-black dark:bg-white dark:text-black text-white text-xs font-bold"
                  >
                    get started now
                  </CardItem>
                </div>
              </CardBody>
            </CardContainer>
            <CardContainer className="inter-var ">
              <CardBody className="bg-gray-50 relative group/card  dark:hover:shadow-2xl dark:hover:shadow-neutral-500/[0.1] dark:bg-black dark:border-[#E2CBFF] border-black/[0.1] w-full md:!w-[350px] h-auto rounded-xl p-6 border">
                <CardItem
                  translateZ="50"
                  className="text-xl font-bold text-neutral-600 dark:text-white "
                >
                  pro
                  <h2 className="text-6xl ">₹1,499</h2>
                </CardItem>
                <CardItem
                  translateZ="60"
                  className="text-neutral-500 text-sm max-w-sm mt-2 dark:text-neutral-300"
                >
                  unlock powerful automations and integrations for serious
                  productivity.
                  <ul className="my-4 flex flex-col gap-2">
                    <li className="flex items-center gap-2">
                      <CheckIcon />
                      25 automations
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon />
                      1000 tasks per month
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon />
                      multi-step workflows
                    </li>
                  </ul>
                </CardItem>
                <div className="flex justify-between items-center mt-8">
                  <CardItem
                    translateZ={20}
                    as="button"
                    className="px-4 py-2 rounded-xl text-xs font-normal dark:text-white"
                  >
                    try now →
                  </CardItem>
                  <CardItem
                    translateZ={20}
                    as="button"
                    className="px-4 py-2 rounded-xl bg-black dark:bg-white dark:text-black text-white text-xs font-bold"
                  >
                    get started now
                  </CardItem>
                </div>
              </CardBody>
            </CardContainer>

            <CardContainer className="inter-var ">
              <CardBody className="bg-gray-50 relative group/card  dark:hover:shadow-2xl dark:hover:shadow-neutral-500/[0.1] dark:bg-black dark:border-white/[0.2] border-black/[0.1] w-full md:!w-[350px] h-auto rounded-xl p-6 border">
                <CardItem
                  translateZ="50"
                  className="text-xl font-bold text-neutral-600 dark:text-white "
                >
                  infinity
                  <h2 className="text-6xl ">₹4,999</h2>
                </CardItem>
                <CardItem
                  translateZ="60"
                  className="text-neutral-500 text-sm max-w-sm mt-2 dark:text-neutral-300"
                >
                  go limitless. automate without any restrictions.
                  <ul className="my-4 flex flex-col gap-2">
                    <li className="flex items-center gap-2">
                      <CheckIcon />
                      unlimited automations
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon />
                      unlimited tasks
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon />
                      advanced workflows
                    </li>
                  </ul>
                </CardItem>
                <div className="flex justify-between items-center mt-8">
                  <CardItem
                    translateZ={20}
                    as="button"
                    className="px-4 py-2 rounded-xl text-xs font-normal dark:text-white"
                  >
                    try now →
                  </CardItem>
                  <CardItem
                    translateZ={20}
                    as="button"
                    className="px-4 py-2 rounded-xl bg-black dark:bg-white dark:text-black text-white text-xs font-bold"
                  >
                    get started now
                  </CardItem>
                </div>
              </CardBody>
            </CardContainer>
          </div>
        </section>
      </main>
    </div>
  );
}
