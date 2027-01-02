// Pastor Jacob's questionnaire answers (2026-12-12): his facts and his own words, into the site.
//
// Jacob returned "What the website needs from you" (seven rounds). This puts the answers in:
//   - Church facts: confirmed founding year, the church line as call only, his own cell as a
//     call-or-text line (`pastorPhone`, a field added in the same PR as this script), Life Groups,
//     the real Wednesday shape (dinner 6:00, Bible study 6:30 for kids and adults).
//   - His words, as written: the gospel (What we believe, Next steps, Home's four stones), the nine
//     beliefs, what makes us Baptist, the Baptist convictions (in place of the Baptist Faith and
//     Message line, which Nathan dropped), the church history, how God led him to Auburn, how the
//     church serves its neighbors, Wednesday Night Kids.
//   - The practice lines rewritten to how Auburn does it: open communion for baptized believers,
//     membership by a conversation with the pastor, elder-led with member votes, no standing nursery,
//     a 40-minute expository sermon, step-free access by the back of the lot.
//   - Every verse in the Legacy Standard Bible (he wants no KJV on the site).
//   - Leadership: the seven leaders he named as people cards; Pastor Rick's card comes off the page
//     (his person document stays, unlinked).
//
// Every edit is a path `set` (or an insert or unset by _key) on a document that is first written
// whole to <backup-folder>. Dry by default: prints old and new for every field.
//   node scripts/content/jacob-answers.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/jacob-answers.mjs <backup-folder> --apply

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done, ref, p, bullet, h2, APPLY } from '../lib/sanity-lib.mjs';

const dir = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!dir) {
  console.error('Pass a backup folder (outside the repo).');
  process.exit(1);
}

// ---------------------------------------------------------------------------------------------
// Jacob's words. Light edits only: his em-dash becomes a period (rule 2), "Kassaundra" as he
// writes it, and the verses he quoted in KJV or NKJV are given in the LSB.
// ---------------------------------------------------------------------------------------------

const GOSPEL = [
  'Jesus Christ is the Son of God who came into this world because He loves us and knew we could never save ourselves.',
  'We have all sinned and fallen short of God’s perfect standard, but Jesus willingly died on the cross to pay the price for our sins and rose again three days later, defeating sin and death.',
  'Because of what He did, forgiveness and eternal life are offered freely to anyone who turns from their sin and places their faith in Him.',
  'You don’t have to clean up your life before coming to Jesus. Come to Him as you are, and let Him change your life.',
];

const BELIEFS = {
  b1: 'We believe the Bible is the inspired, infallible, and inerrant Word of God, written by human authors under the guidance of the Holy Spirit. We believe that every word of Scripture is true, trustworthy, and without error, serving as our final authority in all matters of faith and practice. From Genesis to Revelation, the Bible reveals God’s character, His plan of redemption through Jesus Christ, and His instructions for how we are to live. We believe the Bible is just as relevant today as when it was written and provides everything we need to know God, understand salvation, and grow in our relationship with Him.',
  b2: 'We believe there is one true and living God who eternally exists in three distinct Persons: Father, Son, and Holy Spirit. God the Father reigns sovereignly over all creation, God the Son is Jesus Christ who became flesh to redeem mankind from sin, and God the Holy Spirit convicts the world of sin, brings about spiritual rebirth, and dwells within every believer. Each Person of the Trinity is fully God, equal in divine nature, power, and glory, working together in perfect unity to accomplish God’s eternal purposes.',
  b3: 'We believe Jesus Christ is the eternal Son of God, fully God and fully man, born of the virgin Mary and without sin. He willingly died on the cross as the perfect sacrifice for our sins, taking upon Himself the punishment we deserve, and rose bodily from the grave on the third day, conquering sin and death. We believe He ascended into heaven, where He sits at the right hand of the Father, interceding for believers, and that He will one day return to establish His kingdom. Salvation is found in Jesus Christ alone, through repentance and faith in His finished work on the cross.',
  b7: 'We believe the Holy Spirit is fully God, the third Person of the Trinity, who points people to Jesus Christ through conviction of sin, righteousness, and judgment. At the moment of salvation, the Holy Spirit regenerates, seals, and permanently indwells every believer, securing their salvation in Christ. He guides us into truth, helps us understand God’s Word, equips us for service, and empowers us to live lives that honor God. Through His ongoing work of sanctification, He transforms believers to become more like Jesus Christ.',
  b8: 'We believe God created mankind in His own image, male and female, with inherent dignity, value, and the purpose of knowing, loving, and glorifying Him. Through Adam’s disobedience, sin entered the world, and all humanity inherited a sinful nature that separates us from a holy and righteous God. We believe every person has sinned and fallen short of God’s glory and is unable to earn salvation through good works or personal effort. Our only hope of forgiveness and reconciliation with God is through the saving grace of Jesus Christ.',
  b4: 'We believe salvation is a free gift of God’s grace, made possible through the death, burial, and resurrection of Jesus Christ. Because all people have sinned and are separated from God, salvation cannot be earned through good works, baptism, church membership, or religious traditions. The Bible teaches that a person is saved by turning from their sin in repentance and placing their faith in Jesus Christ alone as Lord and Savior. At the moment of salvation, the believer is forgiven of all sin, made spiritually new, and given the promise of eternal life, secured forever by the power of God.',
  b5: 'We believe baptism and the Lord’s Supper are two ordinances given by Jesus Christ to His church. Baptism is the immersion of a believer in water, symbolizing their identification with the death, burial, and resurrection of Jesus Christ and serving as a public declaration of their faith; it is an act of obedience, not a requirement for salvation. The Lord’s Supper is a time of remembrance in which believers partake of the bread and cup, symbolizing Christ’s body and blood given for our sins. Both ordinances point us to the finished work of Christ and remind us of our commitment to follow Him until He returns.',
  b6: 'We believe the church is the body of Christ, made up of believers who have been saved by grace through faith in Jesus Christ. The local church is a congregation of baptized believers who gather together to worship God, study His Word, pray, encourage one another, and grow in their faith. We believe Christ is the head of the church, and He has called us to proclaim the gospel, make disciples, serve others, and demonstrate His love to the world. The church is not simply a building or a place we attend, but a family of believers united in Christ and committed to fulfilling the Great Commission.',
  b9: 'We believe Jesus Christ will personally and bodily return, just as He promised, to gather His church to Himself before the coming Tribulation. Following the Tribulation, Christ will return to earth in glory to establish His millennial kingdom, reigning in righteousness for a thousand years. We believe there will be a final judgment, where those who have rejected Christ will face eternal separation from God, while those who have trusted in Him will enjoy eternal life in His presence. God will ultimately create a new heaven and a new earth, where sin, suffering, and death will be no more, and His people will dwell with Him forever.',
};

const BAPTIST = [
  p(
    'As a Southern Baptist church, we believe the Bible is our final authority in all matters of faith and practice. We practice believer’s baptism by immersion as a public testimony of salvation, and we observe the Lord’s Supper as a symbolic remembrance of Christ’s sacrifice, not as a means of receiving salvation. We believe each local church is independent and self-governing under the lordship of Jesus Christ, with its members sharing responsibility for the direction and ministry of the church. We also believe in the priesthood of all believers, meaning every Christian has direct access to God through Jesus Christ, and in soul liberty, recognizing that each person is individually accountable to God for their faith and convictions.',
  ),
  p(
    'We are part of the Cincinnati Church Collective and the State Convention of Baptists in Ohio, and through the Cooperative Program we support the work of the North American Mission Board and the International Mission Board, sending missionaries across North America and around the world.',
  ),
];

const CONVICTIONS = [
  p('As a Baptist congregation, we hold to the following foundational convictions:'),
  bullet(
    { text: 'Biblical authority: ', marks: ['strong'] },
    'The Bible is our final authority for faith and practice.',
  ),
  bullet(
    { text: 'Autonomy of the local church: ', marks: ['strong'] },
    'Each congregation governs itself under the Lordship of Jesus Christ.',
  ),
  bullet(
    { text: 'Priesthood of all believers: ', marks: ['strong'] },
    'Every believer has direct access to God through Jesus Christ.',
  ),
  bullet(
    { text: 'Two ordinances: ', marks: ['strong'] },
    'Believer’s baptism by immersion and the Lord’s Supper.',
  ),
  bullet(
    { text: 'Individual soul liberty: ', marks: ['strong'] },
    'Every individual is personally accountable to God.',
  ),
  bullet(
    { text: 'Saved and baptized church membership: ', marks: ['strong'] },
    'Church membership is reserved for those who profess saving faith in Jesus Christ and have received biblical baptism.',
  ),
  bullet(
    { text: 'Two biblical offices: ', marks: ['strong'] },
    'Pastor, elder or overseer, and deacon.',
  ),
  bullet(
    { text: 'Separation of church and state: ', marks: ['strong'] },
    'The church must remain free from governmental control in matters of faith and worship.',
  ),
  h2('Our commitment'),
  p(
    'As First Baptist Church of Auburn, we commit ourselves to the faithful proclamation of God’s Word, the defense of biblical truth, the making of disciples, the advancement of the gospel, and the glorification of our Lord and Savior, Jesus Christ.',
  ),
  p({ text: 'To know Christ. To make Him known. To glorify God.', marks: ['strong'] }),
];

const HISTORY = [
  p(
    'The story of First Baptist Church of Auburn began in 1957 with a burden on the heart of Reasha Staton to see a Baptist church established in the Auburn community. She approached Rev. Venon Tally, pastor of Woods-Station Baptist Church, with that desire, and what began as a vision soon became a growing ministry.',
  ),
  p(
    'Woods-Station Baptist Church held a two-week Vacation Bible School in Auburn, enrolling 90 children. Each evening, revival services were held with approximately 60 people in attendance. Following Vacation Bible School, prayer meetings continued in the Staton home, laying a spiritual foundation for the church that was to come.',
  ),
  p(
    'In February 1958, a building was rented on Hamilton-Scipio Road. Woods-Station continued to faithfully support the growing mission, while the State Mission Board provided the first month’s rent and a heating stove. Sunday School materials were donated by the Sunday School Board in Nashville, Tennessee.',
  ),
  p(
    'On February 4, 1959, the mission was officially incorporated, with William Angel serving as pastor. In 1960, James Hoover generously donated one acre of land upon which the church still stands today. Construction of the basement began in March 1961, and on May 8, 1963, the first worship service was held in our present auditorium, with Pastor John Turner preaching the inaugural sermon.',
  ),
  p(
    'As the church continued to grow, a fellowship hall was added in 1977. In 1987, additional land was purchased, expanding the church grounds to the beautiful ten-acre property we enjoy today.',
  ),
  p(
    'Throughout our history, nineteen pastors have faithfully served the congregation of First Baptist Church of Auburn. Generations of believers have worshiped, prayed, served, and proclaimed the Gospel of Jesus Christ within these walls. Over the years, several men have answered God’s call to ministry and gone out from this congregation to serve as pastors and missionaries.',
  ),
  p(
    'What began with the burden of one faithful believer, a Vacation Bible School, and prayer meetings in a home has become a lasting testimony to the faithfulness of God. While much has changed since 1957, our purpose remains the same: to know Christ, to make Him known, and to glorify God.',
  ),
  p('“Yahweh has done great things for us; We are glad.” Psalm 126:3 (LSB)'),
];

const LED_TO_AUBURN = [
  p(
    'In 2022, I learned of a church in Hamilton that was searching for a pastor. At the time, I had taken a season away from pastoral ministry to help care for my father as he underwent open-heart surgery. Having moved back to the Dayton area to be closer to family, I had resigned from the church where I had been serving.',
  ),
  p(
    'By the middle of 2022, I felt it was time to begin seeking opportunities to return to pastoral ministry, and it was then that I first heard about First Baptist Church of Auburn. I was invited to preach one Sunday morning, and as God’s providence would have it, the church was also holding a community outreach event that same day. Kassaundra and I quickly fell in love with the people of Auburn and their genuine heart for serving their community.',
  ),
  p(
    'In November 2022, I began serving as pastor of First Baptist Church of Auburn, and the rest, as they say, is history! We are grateful for how God brought us to Auburn and count it a privilege to serve alongside this wonderful church family.',
  ),
];

const SERVE = [
  p(
    'At First Baptist Church of Auburn, we believe that sharing the love of Jesus Christ goes beyond the walls of our church. We desire to be a blessing to our community by meeting practical needs, encouraging families, and demonstrating the love of Christ through service. Throughout the year, we serve our neighbors in several ways:',
  ),
  bullet(
    { text: 'Food pantry: ', marks: ['strong'] },
    'available year-round to individuals and families in need of food assistance.',
  ),
  bullet(
    { text: 'Wednesday community meal: ', marks: ['strong'] },
    'a free meal every Wednesday evening at 6:00 PM. Everyone is welcome!',
  ),
  bullet(
    { text: 'Back-to-school supplies: ', marks: ['strong'] },
    'helping children start the school year with the supplies they need.',
  ),
  bullet(
    { text: 'Coats for Kids: ', marks: ['strong'] },
    'warm coats for children in need during the winter months.',
  ),
  bullet(
    { text: 'Christmas outreach: ', marks: ['strong'] },
    'gifts for families in need during the Christmas season.',
  ),
  p(
    'Whether you are facing a difficult season or simply need a helping hand, we want you to know that you are loved, valued, and welcome here. Our desire is not only to tell our neighbors about the love of Jesus but to demonstrate it through our actions.',
  ),
  p(
    '“Little children, let us not love with word or with tongue, but in deed and truth.” 1 John 3:18 (LSB)',
  ),
];

// The seven leaders Jacob named (round 5.6). Monograms until he sends photos.
const LEADERS = [
  [
    'person-roger-sheldon',
    'Dr. Roger Sheldon',
    'Elder',
    'Currently on loan to First Baptist Church of Cleves.',
  ],
  [
    'person-tim-wisecup',
    'Brother Tim Wisecup',
    'Deacon',
    'Ask Tim about Life Groups, fellowship and workdays.',
  ],
  [
    'person-donette-young',
    'Donette Young',
    'Children’s ministry and food pantry',
    'Leads Wednesday Night Kids and the church van, and organizes the food pantry.',
  ],
  [
    'person-kassaundra-wysong',
    'Kassaundra Wysong',
    'Worship leader',
    'Leads worship on Sundays. Parents with questions about the children can ask her too.',
  ],
  ['person-karen-york', 'Karen York', 'Pianist', 'Plays for the hymns on Sunday mornings.'],
  [
    'person-martha-wisecup',
    'Martha Wisecup',
    'Treasurer and Sunday School teacher',
    'Keeps the church’s books and teaches Sunday School.',
  ],
  [
    'person-josiah-wysong',
    'Josiah Wysong',
    'Children’s Bible teacher',
    'Teaches the children’s Bible study.',
  ],
];

// ---------------------------------------------------------------------------------------------
// The edits, by document. Paths are Sanity JSONMatch paths; `_key` selectors only.
// ---------------------------------------------------------------------------------------------

const K = (k) => `[_key=="${k}"]`;
const span = (block, s) => `${K(block)}.children${K(s)}.text`;
const PB = (k) => `pageBuilder${K(k)}`;

const NURSERY_ROW =
  'There is no standing nursery, because some Sundays there are no little ones. Tell us you are coming, and two background-checked adults will look after them, or keep them with you.';
const SAFETY =
  'Every adult who works with children is background-checked, and there are always two adults in the room. Questions? Ask Pastor Jacob or Kassaundra.';

// Planner rows are the same on Home and Plan your visit.
const plannerRows = (blockKey) => ({
  [`${PB(blockKey)}.rows${K('pl-school')}.title`]: 'Life Groups',
  [`${PB(blockKey)}.rows${K('pl-school')}.note`]:
    'Our Sunday School: adults open the Bible together in the lower level, with the coffee on. Optional on a first visit: plenty of people come just for worship.',
  [`${PB(blockKey)}.rows${K('pl-nursery')}.note`]: NURSERY_ROW,
  [`${PB(blockKey)}.rows${K('pl-kids')}.title`]: 'Kids during Life Groups',
  [`${PB(blockKey)}.rows${K('pl-kids')}.note`]:
    'When children come, two background-checked adults look after them in the lower level.',
  [`${PB(blockKey)}.rows${K('pl-teen')}.title`]: 'Teens',
  [`${PB(blockKey)}.rows${K('pl-teen')}.note`]: 'Teens are welcome in Life Groups with the adults.',
  [`${PB(blockKey)}.rows${K('pl-worship')}.note`]:
    'We sing, pray and hear a sermon of about 40 minutes, preached verse by verse through a book of the Bible.',
  [`${PB(blockKey)}.rows${K('pl-kids-worship')}.note`]:
    'Children are welcome in worship, with a basket of crayons and coloring pages, and nobody minds a little noise.',
});

const SETS = {
  siteSettings: {
    foundedConfirmed: true,
    phoneTakesTexts: false,
    pastorPhone: '(937) 620-8693',
    pastorPhoneLabel: 'Pastor Jacob',
    [`serviceTimes${K('sunday-school')}.label`]: 'Life Groups (Sunday School for all ages)',
    [`serviceTimes${K('wednesday')}.label`]: 'Wednesday Bible study for kids and adults',
    [`serviceTimes${K('wednesday')}.note`]: 'free dinner for everyone at 6:00',
  },
  homePage: {
    ...plannerRows('home-planner'),
    [`${PB('home-kids')}.body${K('k2')}.children${K('k3')}.text`]:
      'Wednesday nights are theirs: dinner at 6:00, then Bible study at 6:30, and home at 7:00.',
    [`${PB('home-gospel')}.cards${K('gn-made')}.title`]: 'He came for us',
    [`${PB('home-gospel')}.cards${K('gn-made')}.body`]: GOSPEL[0],
    [`${PB('home-gospel')}.cards${K('gn-made')}.note`]: 'John 3:16',
    [`${PB('home-gospel')}.cards${K('gn-sinned')}.body`]:
      'We have all sinned and fallen short of God’s perfect standard.',
    [`${PB('home-gospel')}.cards${K('gn-jesus')}.body`]:
      'Jesus willingly died on the cross to pay the price for our sins and rose again three days later, defeating sin and death.',
    [`${PB('home-gospel')}.cards${K('gn-new')}.title`]: 'Come as you are',
    [`${PB('home-gospel')}.cards${K('gn-new')}.body`]: `${GOSPEL[2]} ${GOSPEL[3]}`,
    [`${PB('home-pastor')}.body`]: [
      p(
        'Hi, I’m Jacob Wysong. Kassaundra and I first came to Auburn in 2022, when I was invited to preach on the same Sunday the church held a community outreach event. We quickly fell in love with these people and their genuine heart for their community, and I began serving as pastor that November.',
      ),
      p(
        'On Sundays I preach through the Bible book by book, verse by verse. I would love to meet you.',
      ),
    ],
  },
  'page-what-we-believe': {
    [`${PB('wwb-short')}.body`]: [p(GOSPEL.join(' '))],
    ...Object.fromEntries(
      Object.entries(BELIEFS).map(([k, v]) => [`${PB('wwb-cards')}.cards${K(k)}.body`, v]),
    ),
    [`${PB('wwb-baptist')}.body`]: BAPTIST,
    [`${PB('wwb-full')}.heading`]: 'Our Baptist convictions',
    [`${PB('wwb-full')}.body`]: CONVICTIONS,
  },
  'page-next-steps': {
    [`${PB('ns-know')}.body${K('ap50')}.children${K('ap49')}.text`]:
      '“If you confess with your mouth Jesus as Lord, and believe in your heart that God raised Him from the dead, you will be saved.” Romans 10:9 (LSB)',
    [`${PB('ns-steps')}.steps${K('ns-baptism')}.body`]:
      'Baptism is how a believer says in front of everyone, I belong to Jesus. We baptize by immersion, after a person has trusted Christ. If that is you, talk to Pastor Jacob.',
    [`${PB('ns-steps')}.steps${K('ns-member')}.body`]:
      'Membership starts with a conversation with Pastor Jacob about how you came to faith. Church membership is for those who have trusted Jesus Christ and been baptized as believers.',
    [`${PB('ns-steps')}.steps${K('ns-group')}.body`]:
      'Life Groups (Sunday School) meet at 9:45 before worship. On Wednesday nights there is a free dinner at 6:00 and Bible study at 6:30 for adults and children, and men’s and women’s Bible studies meet on alternating weeks.',
    [`${PB('ns-steps')}.steps${K('ns-serve')}.body`]:
      'Greeters, the kids on Wednesday nights, the food pantry, workdays: a church family runs on people who pitch in.',
    [`${PB('ns-cta')}.subhead`]:
      'Not sure where to start? Call or text Pastor Jacob, and he will be glad to talk.',
  },
  'page-plan-your-visit': {
    ...plannerRows('pyv-planner'),
    [`${PB('pyv-walk')}.stops${K('stop1')}.body`]:
      'Turn in from Hamilton-Scipio Road and park in the lot in front of the church.',
    [`${PB('pyv-walk')}.stops${K('stop4')}.title`]: 'Kids stay with you, or with a helper',
    [`${PB('pyv-walk')}.stops${K('stop4')}.body`]:
      'Children are welcome in worship, with a basket of crayons and coloring pages. If you would like a hand with little ones, tell us and two background-checked adults will look after them.',
    [`${PB('pyv-walk')}.stops${K('stop5')}.body`]:
      'Sit wherever you like. We sing newer songs and two hymns with the piano, pray, and hear a sermon of about 40 minutes.',
    [`${PB('pyv-kids')}.body`]: [
      p(
        'Children are welcome in the service, and wiggles are fine. There are baskets with crayons and coloring pages for them.',
      ),
      p(
        'We do not run a nursery every week, because some Sundays there are no little ones. When a family comes, adults are ready to look after the children. Tell us you are coming and we will be ready for you.',
      ),
      p(SAFETY),
      p(
        'Wednesday nights are the kids’ night: dinner at 6:00, Bible study at 6:30 and home at 7:00. The church van can give children a ride.',
      ),
    ],
    [`${PB('pyv-kids-ages')}.cards${K('age-nursery')}.body`]:
      'There is no standing nursery. When little ones come, two background-checked adults are ready to care for them, or they can stay with you.',
    [`${PB('pyv-kids-ages')}.cards${K('age-children')}.body`]:
      'Wednesday Night Kids: dinner at 6:00, Bible study at 6:30 and home at 7:00, with food, fun and friends. Every Christmas they put on a program for the whole church.',
    [`${PB('pyv-kids-ages')}.cards${K('age-children')}.note`]: 'Wednesday nights',
    [`${PB('pyv-kids-ages')}.cards${K('age-students')}.body`]:
      'Youth meet on Wednesday nights for dinner and Bible study: the Bible opened, real questions and some fun.',
    [`${PB('pyv-kids-ages')}.intro`]:
      'Kids are part of the church family here, and Wednesday night is their night.',
    [`${PB('pyv-worship')}.body${K('ap16')}.children${K('ap15')}.text`]:
      'We sing, pray and open the Bible together. The sermon runs about 40 minutes.',
    [`${PB('pyv-worship')}.body${K('ap18')}.children${K('ap17')}.text`]:
      'The music is blended: newer songs with a backing track, and two hymns with the piano. You do not need to know the tunes.',
    [`${PB('pyv-worship')}.body${K('ap20')}.children${K('ap19')}.text`]:
      'Bring your Bible if you have one. Pastor Jacob preaches from the New King James Version, and there are pew Bibles for anyone who needs one.',
    [`${PB('pyv-worship')}.body${K('ap22')}.children${K('ap21')}.text`]:
      'Pastor Jacob preaches expository sermons, book by book and verse by verse, so you hear what the text says and what it means for the week ahead.',
    [`${PB('pyv-worship')}.body${K('ap26')}.children${K('ap25')}.text`]:
      'We practice open communion: if you are a baptized believer in Jesus, you are welcome to take the Lord’s Supper with us. If not, simply let the bread and cup pass.',
    [`${PB('pyv-map')}.intro`]: 'Easy to reach from Hamilton, Oxford and Fairfield.',
    [`${PB('pyv-here')}.body`]: [
      bullet(
        'A ramp leads from the parking lot up to the front doors, and there are spaces for wheelchairs in the sanctuary.',
      ),
      bullet(
        'The restroom is downstairs. For a step-free way in, go around to the back of the parking lot and come in at the basement door, which is also the way into the fellowship hall.',
      ),
      bullet(
        'There is no hearing loop or assisted listening, and no large-print Bibles, but the bulletin is printed in fairly large type.',
      ),
      bullet(
        { text: 'From Hamilton: ', marks: ['strong'] },
        'take 129 west (Millville Avenue). Where 129 jogs left by the BP, turn right at the next light. The church is 3.5 miles on the left.',
      ),
      bullet(
        { text: 'From Fairfield: ', marks: ['strong'] },
        'take 127 north to High Street and follow 129 west. Where 129 jogs left by the BP, turn right at the next light. The church is 3.5 miles on the left.',
      ),
      bullet(
        { text: 'From Oxford: ', marks: ['strong'] },
        'take 27 south. Where 27 jogs right by the BP, turn right at the next light onto 129 west. The church is 3.5 miles on the left.',
      ),
    ],
  },
  'faq-children': {
    [`answer${K('k46')}.children${K('k47')}.text`]: `${NURSERY_ROW} ${SAFETY}`,
  },
  'faq-communion': {
    [`answer${K('k59')}.children${K('k60')}.text`]:
      'Yes. We practice open communion. All that we ask is that you be a baptized believer in Jesus.',
  },
  'faq-how-long': {
    [`answer${K('k40')}.children${K('k41')}.text`]:
      'Worship starts at 11:00, and the sermon runs about 40 minutes. Life Groups (our Sunday School) meet at 9:45 with coffee ready, if you would like to come to that too.',
  },
  'faq-sunday-school': {
    [`answer${K('k42')}.children${K('k43')}.text`]:
      'No. Life Groups (our Sunday School) meet before worship, and the coffee is on. Come for both, or just for worship.',
  },
  aboutPage: {
    [`${PB('about-hero')}.subhead`]:
      'A Southern Baptist church in the hamlet of Auburn, Ross Township, since 1959, serving Millville, Ross and Hamilton.',
    [`${PB('about-timeline')}.steps${K('tl-today')}.body`]:
      'Life Groups and worship on Sunday morning, and a free dinner and Bible study on Wednesday night. Come and see.',
  },
  'page-leadership': {
    [`${PB('lead-hero')}.subhead`]:
      'A pastor, an elder, a deacon and the volunteers who keep things going, all glad to know your name.',
    [`${PB('lead-how')}.body`]: [
      p(
        'We are an elder-led church. The pastor and elders lead and teach, and the deacons serve the church family in their physical well-being. The members vote on the yearly budget and on calling a pastor, and welcome new members together.',
      ),
    ],
    [`${PB('lead-contact')}.intro`]:
      'Call the church, or call or text Pastor Jacob directly. There are no office hours, so a text is often the quickest way.',
    seoDescription:
      'Meet the pastor, elder, deacon and volunteers who serve First Baptist Church of Auburn.',
  },
  'person-jacob-wysong': {
    bio: 'Has served as pastor since November 2022, and preaches through the Bible book by book, verse by verse.',
  },
  'page-pastoral-care': {
    [`${PB('pc-reach')}.body${K('ap85')}.children${K('ap84')}.text`]:
      'If it cannot wait, call or text Pastor Jacob’s own number, in the card below, and say it is urgent. That is the number to use at night and on weekends too.',
    [`${PB('pc-reach')}.body${K('ap87')}.children${K('ap86')}.text`]:
      'There are no office hours. A call or a text is the quickest way to reach him.',
    [`${PB('pc-care')}.cards${K('pc-visit')}.body`]:
      'If you or someone you love is in the hospital or cannot get out, let us know and Pastor Jacob will visit.',
    [`${PB('pc-care')}.cards${K('pc-communion')}.body`]:
      'If you cannot get to church, Pastor Jacob is glad to share the Lord’s Supper with you at home or in the hospital. Just ask.',
    [`${PB('pc-care')}.cards${K('pc-wedding')}.body`]:
      'Pastor Jacob is glad to marry couples, members or not, after meeting with them for marriage counseling first. Please get in touch well before the date.',
    [`${PB('pc-care')}.cards${K('pc-help')}.body`]:
      'If you are short on groceries, text Pastor Jacob. The church can help with food, though we are not usually able to help with bills. Nobody will make you feel awkward for asking.',
  },
  'form-prayer': {
    [`questions${K('q-share')}.label`]:
      'You may share this with the church family on our WhatsApp prayer group',
    intro:
      'Tell us what to pray for, in as few or as many words as you like. Your request goes to Pastor Jacob, and he will pray for you. Tick the box below if you would like the church family to pray too: he will share it on the church’s WhatsApp prayer group.',
  },
  'page-ministries': {
    [`${PB('min-fyp')}.groups${K('g-new')}.cards${K('n-coffee')}.body`]:
      'Want to talk before you visit, or after? Call or text Pastor Jacob, and he will be glad to sit down over coffee and answer anything.',
    [`${PB('min-fyp')}.groups${K('g-every')}.cards${K('e-school')}.title`]: 'Life Groups',
    [`${PB('min-fyp')}.groups${K('g-every')}.cards${K('e-school')}.body`]:
      'Sunday School for all ages at 9:45, in the lower level, working through the Bible together with the coffee on. Ask Tim, Donette or Pastor Jacob.',
    [`${PB('min-fyp')}.groups${K('g-kids')}.cards${K('k-kids')}.body`]:
      'Every Wednesday: dinner at 6:00, Bible study at 6:30 and home at 7:00, with food, fun and friends. Need a ride? The church van, led by Donette, can bring children to church and home again.',
    [`${PB('min-fyp')}.groups${K('g-kids')}.cards${K('k-youth')}.body`]:
      'Youth meet on Wednesday nights for dinner at 6:00 and Bible study at 6:30: the Bible opened, real questions and some fun. Ask Donette.',
    [`${PB('min-fyp')}.groups${K('g-adults')}.cards${K('a-bible')}.body`]:
      'On Wednesday nights, a free dinner at 6:00 and then Bible study at 6:30 while the kids have their own. Men’s and women’s Bible studies meet on alternating weeks.',
    [`${PB('min-fyp')}.groups${K('g-serve')}.cards${K('s-kids')}.body`]: `Help with the kids on Wednesday nights and at events like the Christmas program. ${SAFETY}`,
    [`${PB('min-fyp')}.groups${K('g-serve')}.cards${K('s-pantry')}.title`]:
      'Food pantry and outreach',
    [`${PB('min-fyp')}.groups${K('g-serve')}.cards${K('s-pantry')}.body`]:
      'Help with the food pantry, which runs all year, or with back-to-school supplies, Coats for Kids and the Christmas gifts. Ask Donette.',
    [`${PB('min-serve')}.body`]: SERVE,
  },
  contactPage: {
    formIntroNote:
      'A real person reads every message, usually within a day or two. You can also call the church, or call or text Pastor Jacob.',
  },
  'page-events': {
    [`${PB('ev-week')}.intro`]:
      'Life Groups and worship on Sunday, and a free dinner and Bible study on Wednesday evening, every week of the year.',
  },
  'page-give': {
    [`${PB('gv-care')}.body${K('gv-care-2')}.children${K('gv-care-2-s')}.text`]:
      'The offering is always counted by two people, and everyone who gives by check or envelope gets a giving statement each January for their taxes.',
    [`${PB('gv-care')}.body${K('gv-care-3')}.children${K('gv-care-3-s')}.text`]:
      'The members vote on the yearly budget.',
  },
  'e598cb8a-3b05-47a1-8f63-e453a25ea0ca': {
    [`${PB('fzsz5ycwks')}.verse`]:
      'For today in the city of David there has been born for you a Savior, who is Christ the Lord.',
    [`${PB('fzsz5ycwks')}.translation`]: 'LSB',
  },
};

// Array edits that a path `set` cannot express: inserts after a key, and unsets by key.
const STRUCT = {
  aboutPage: {
    insertAfter: [
      [
        PB('about-story') + '.body' + K('gbp2'),
        [
          p(
            'At First Baptist Church of Auburn, we’re a church family that believes in preaching the truth of God’s Word, loving our neighbors, and making sure everyone who walks through our doors knows they are welcome. We’re not interested in simply filling seats on Sunday mornings; we want to see lives changed by the gospel of Jesus Christ and families growing together in their faith.',
          ),
        ],
      ],
      [
        PB('about-timeline'),
        [
          {
            _key: 'about-history',
            _type: 'richTextSection',
            heading: 'Our history',
            width: 'narrow',
            body: HISTORY,
          },
        ],
      ],
      [
        PB('about-building') + '.body' + K('about-building-p2'),
        [
          p(
            'James Hoover gave the first acre in 1960, the basement went in from 1961, and the first service in the present auditorium was held on May 8, 1963. The fellowship hall followed in 1977, and in 1987 the grounds grew to ten acres. We still worship in that 1963 auditorium.',
          ),
        ],
      ],
    ],
  },
  'page-next-steps': {
    insertAfter: [[PB('ns-know') + '.body' + K('ap50'), [p(GOSPEL.join(' '))]]],
  },
  'page-leadership': {
    // Jacob's own story in place of the third-person paragraph; the TikTok line (ap67) stays.
    unset: [PB('lead-pastor') + '.body' + K('k14'), PB('lead-people') + '.people' + K('lp2')],
    insertBefore: [[PB('lead-pastor') + '.body' + K('ap67'), LED_TO_AUBURN]],
    insertAfter: [
      [
        PB('lead-people') + '.people' + K('lp1'),
        LEADERS.map(([id], i) => ({
          _key: `lp-${id.replace('person-', '')}`,
          ...ref(id),
          _weak: false,
          order: i,
        })).map(({ order, ...r }) => r),
      ],
    ],
  },
  'page-ministries': {
    unset: [
      PB('min-fyp') + '.groups' + K('g-adults') + '.cards' + K('a-music'),
      PB('min-fyp') + '.groups' + K('g-serve') + '.cards' + K('s-music'),
    ],
  },
};

// Text that only gets a sentence added (both copies of the privacy page's prayer paragraph).
const APPEND = {
  privacyPage: {
    [`body${K('pv-prayer')}.children${K('ap82')}.text`]:
      ' If you tick the box to share it, Pastor Jacob passes it on to the church family through the church’s WhatsApp prayer group; otherwise it stays with him.',
    [`${PB('pv-policy')}.body${K('pv-prayer')}.children${K('ap82')}.text`]:
      ' If you tick the box to share it, Pastor Jacob passes it on to the church family through the church’s WhatsApp prayer group; otherwise it stays with him.',
  },
};

// ---------------------------------------------------------------------------------------------
// Reading a path on a fetched document, for the dry run and the append check.
// ---------------------------------------------------------------------------------------------
function getPath(doc, path) {
  const parts = path.match(/[^.[\]]+|\[_key=="[^"]+"\]/g);
  let cur = doc;
  for (const part of parts) {
    if (cur == null) return undefined;
    const m = part.match(/^\[_key=="([^"]+)"\]$/);
    cur = m ? (Array.isArray(cur) ? cur.find((x) => x?._key === m[1]) : undefined) : cur[part];
  }
  return cur;
}
const show = (v) => (typeof v === 'string' ? v : String(JSON.stringify(v))).slice(0, 110);

// ---------------------------------------------------------------------------------------------
// sanity-lib's key() counts k0, k1... which can collide with older keys in the same array
// (About's story already has a k6). Give every generated key a prefix of its own.
const rekey = (v) => {
  if (Array.isArray(v)) v.forEach(rekey);
  else if (v && typeof v === 'object') {
    if (typeof v._key === 'string' && /^k\d+$/.test(v._key)) v._key = `ja-${v._key}`;
    Object.values(v).forEach(rekey);
  }
};
rekey(SETS);
rekey(STRUCT);

let n = 0;
mkdirSync(dir, { recursive: true });
const ids = [...new Set([...Object.keys(SETS), ...Object.keys(STRUCT), ...Object.keys(APPEND)])];
const docs = Object.fromEntries(
  await Promise.all(ids.map(async (id) => [id, await client.getDocument(id)])),
);
let missing = 0;
for (const id of ids) {
  if (!docs[id]) {
    console.error(`MISSING document ${id}`);
    missing++;
  }
}
// Every path must already exist (a typo would otherwise create a stray field), except the new
// Church facts fields.
const NEW_FIELDS = new Set(['pastorPhone', 'pastorPhoneLabel']);
for (const [id, sets] of Object.entries(SETS)) {
  for (const path of Object.keys(sets)) {
    if (
      !NEW_FIELDS.has(path) &&
      getPath(docs[id], path) === undefined &&
      !/\.(note|title)$/.test(path)
    ) {
      console.error(`MISSING path ${id} :: ${path}`);
      missing++;
    }
  }
}
for (const [id, s] of Object.entries(STRUCT)) {
  for (const [path] of [...(s.insertAfter ?? []), ...(s.insertBefore ?? [])]) {
    if (getPath(docs[id], path) === undefined) {
      console.error(`MISSING anchor ${id} :: ${path}`);
      missing++;
    }
  }
}
if (missing) {
  console.error(`${missing} problem(s); nothing written.`);
  process.exit(1);
}

if (APPLY)
  for (const id of ids) writeFileSync(join(dir, `${id}.json`), JSON.stringify(docs[id], null, 2));

// The seven leaders: created only if missing.
for (const [id, name, role, bio] of LEADERS) {
  const existing = await client.getDocument(id);
  if (existing) continue;
  console.log(`+ person ${id}: ${name}, ${role}`);
  await apply(`create ${id}`, () =>
    client.create({
      _id: id,
      _type: 'person',
      name,
      role,
      bio,
      showEmail: false,
      order: LEADERS.findIndex((l) => l[0] === id) + 2,
    }),
  );
  n++;
}

// --from=<id> resumes a run that stopped part way (the first apply stopped at page-leadership).
const from = process.argv.find((a) => a.startsWith('--from='))?.slice(7);
let started = !from;
for (const id of ids) {
  if (!started && id !== from) continue;
  started = true;
  const doc = docs[id];
  const sets = { ...(SETS[id] ?? {}) };
  for (const [path, extra] of Object.entries(APPEND[id] ?? {})) {
    const old = getPath(doc, path);
    if (typeof old === 'string' && !old.includes('WhatsApp')) sets[path] = old + extra;
  }
  for (const [path, v] of Object.entries(sets)) {
    const old = getPath(doc, path);
    if (JSON.stringify(old) === JSON.stringify(v)) {
      delete sets[path];
      continue;
    }
    console.log(`~ ${id} :: ${path}\n    was: ${show(old)}\n    now: ${show(v)}`);
  }
  const s = STRUCT[id] ?? {};
  for (const path of s.unset ?? []) console.log(`- ${id} :: ${path} (${show(getPath(doc, path))})`);
  for (const [path, items] of s.insertAfter ?? [])
    console.log(`+ ${id} :: after ${path}: ${items.length} item(s)`);
  for (const [path, items] of s.insertBefore ?? [])
    console.log(`+ ${id} :: before ${path}: ${items.length} item(s)`);

  // The client keeps ONE unset and ONE insert per patch (a second call replaces the first), so
  // each goes in its own patch inside one transaction. Re-runs are safe: an unset whose target
  // is gone, or an insert whose first item's _key is already in the document, is skipped.
  const present = JSON.stringify(doc);
  const unsets = (s.unset ?? []).filter((path) => getPath(doc, path) !== undefined);
  const has = (items) => present.includes(`"_key":"${items[0]._key}"`);
  const after = (s.insertAfter ?? []).filter(([, items]) => !has(items));
  const before = (s.insertBefore ?? []).filter(([, items]) => !has(items));
  if (!Object.keys(sets).length && !unsets.length && !after.length && !before.length) continue;
  await apply(`patch ${id}`, () => {
    const tx = client.transaction();
    if (Object.keys(sets).length) tx.patch(client.patch(id).set(sets));
    for (const path of unsets) tx.patch(client.patch(id).unset([path]));
    for (const [path, items] of after) tx.patch(client.patch(id).insert('after', path, items));
    for (const [path, items] of before) tx.patch(client.patch(id).insert('before', path, items));
    return tx.commit();
  });
  n++;
}

done(n);
