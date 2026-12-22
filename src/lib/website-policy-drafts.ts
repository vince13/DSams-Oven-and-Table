/** Proposed customer policy wording for owner review. Not approved and not published. */
export const WEBSITE_POLICY_DRAFT_VERSION = "draft-owner-review-63844-2026-12-21";
export const WEBSITE_POLICY_DRAFT_UPDATED_AT = "2026-12-21";

export interface WebsitePolicyDraft {
  key: "privacy" | "terms" | "returns" | "allergens";
  title: string;
  path: string;
  version: string;
  updatedAt: string;
  status: "review";
  ownerApproval: "required";
  publication: "unpublished";
  intro: string;
  body: string;
}

const CONTACT =
  "D Sams Oven & Table, Court Area Okposi, Ohaozara LGA, Ebonyi State. Phone 070 483 11757. Email hello@dsamsovenandtable.com.";

export const PRIVACY_POLICY_DRAFT: WebsitePolicyDraft = {
  key: "privacy",
  title: "Privacy notice",
  path: "/privacy",
  version: WEBSITE_POLICY_DRAFT_VERSION,
  updatedAt: WEBSITE_POLICY_DRAFT_UPDATED_AT,
  status: "review",
  ownerApproval: "required",
  publication: "unpublished",
  intro:
    "This draft explains how D Sams Oven & Table handles customer and website information. It is ready for owner review and is not an approved privacy notice.",
  body: `This privacy notice is a draft prepared for owner review. It is not yet approved and is not in force.

Who operates this website

This website is operated for D Sams Oven & Table, a bakery, restaurant and celebration kitchen at Court Area Okposi, Ohaozara LGA, Ebonyi State. The same trading name is used on the website, in BOMI, and on customer contact details.

A separate registered company name, registration number, or Data Protection Officer has not been confirmed for this notice. Until the owner confirms those details, this draft identifies the operator as D Sams Oven & Table at the published address.

For privacy questions about this website, orders, or enquiries, contact ${CONTACT} Opening hours currently shown on the website are 8:00am to 11:00pm.

Customer information and recruitment information are different

This notice covers customers and website visitors. Job applicants are covered by the separate applicant privacy notice at https://dsamsovenandtable.com/careers/privacy. The two notices use the same published contact details and the same trading name. Recruitment records are not treated as customer orders.

What this website currently does

Online ordering is not open yet. The storefront and customer catalogue are not published for customer ordering. Payment is not taken on this website. Customer accounts are not offered. No analytics, advertising, or marketing tags are installed.

The website enquiry form currently saves details in the visitor’s browser. It does not send the enquiry to the D Sams inbox.

Careers vacancies are listed on this website. Genuine public applications are not open. A controlled owner-test path exists for checking recruitment. Applicant handling is described in the careers notice.

Information customers may provide when ordering opens

When guest checkout is published, an order can collect the customer’s full name, phone number, email address, order items, collection or delivery choice, delivery address where delivery is chosen, and any order notes. Checkout also records that the customer confirmed the privacy notice. There is no customer account login.

The website does not ask for card details, because online payment is not enabled.

Information used for custom cakes, catering and other enquiries

The enquiry form can collect enquiry type, name, phone number, email address if given, preferred date, servings or guest numbers, occasion, indicative budget, product or option notes, and a message. At present those details stay in the visitor’s browser for up to 7 days unless the visitor clears them. If D Sams later connects the form to a business inbox, this notice will be updated before that change is treated as live.

Why customer information is used

Customer information is used to receive and fulfil an order, contact the customer about that order, arrange collection or delivery, keep a record of what was ordered, handle a complaint, and keep the consent record required before checkout. Website information is also used to keep the cart working and to show an order confirmation.

This draft does not invent a statutory lawful-basis statement. The owner and legal adviser still need to confirm the wording that will be used when the notice is approved.

Recruitment applications

If someone applies for a published vacancy, the careers website can collect full name, email address, phone number, location, relevant experience, availability, the vacancy, a short statement, and optionally a current role, portfolio or CV link, and a CV file. Those records are used for recruitment review by authorised D Sams administrators. They are stored through BOMI. CVs are kept in private storage and are not given a public web address. Full applicant wording is in the careers privacy notice.

Browser storage, cookies and sessions

The website can keep a cart in the browser so items remain after a reload. After a guest order is placed, the confirmation page can keep the latest order in the browser session, and the website can set a necessary order cookie so the same visitor can reopen that confirmation. The cookie is not used for advertising.

Website enquiries (custom cakes, catering and general messages) are submitted through this website and stored securely for D Sams staff to respond. They are not kept only in the browser.

A restricted careers owner-test cookie is used only for the controlled recruitment check. It is not a customer marketing cookie.

No analytics or marketing cookies are used. If that changes, this notice will be updated and any required consent will be added before those tools are switched on.

Who can see customer information

When ordering is live, authorised D Sams staff who operate the storefront, orders, collection or delivery can see the customer and order details needed for that work. Other businesses using BOMI cannot read D Sams customer records.

Service providers

The website is hosted so pages can be served to visitors. Order, catalogue and recruitment records used by D Sams are processed in BOMI. BOMI uses hosted database, application hosting, and private file storage to run those services. These providers process information only to operate the website and the D Sams systems.

No payment provider is taking customer payments on this website. No email or SMS marketing service is connected for customer campaigns. Order-status email or SMS is not currently sending live customer messages.

Security

Access to BOMI is limited to authorised users. Storefront requests from this website are signed on the server. Private files are not given permanent public links. No security measure removes every risk, and this draft does not claim a formal certification.

How long information is kept

A final retention period has not been approved. Until the owner confirms periods, order, enquiry and customer records will be kept only for as long as needed to respond, fulfil the order, handle a complaint, and keep any records the business later confirms it must keep. Browser cart records expire after 7 days or when the visitor clears them. Recruitment retention is proposed separately in the careers notice and still needs owner approval.

Your requests

A customer or visitor may ask D Sams to confirm whether their information is held, to correct inaccurate details, or to delete information that is no longer needed, subject to any record-keeping the owner later confirms. Send the request to hello@dsamsovenandtable.com or call 070 483 11757. The owner still needs to confirm whether a dedicated privacy contact will replace these published details.

Children

This website is intended for customers who can place an order or make an enquiry. It is not directed at children.

Changes to this notice

If this notice is approved and later changed in a material way, the updated version and date will be published on this page. Checkout will continue to record the exact policy version accepted with an order.

Contact

${CONTACT}`,
};

export const TERMS_POLICY_DRAFT: WebsitePolicyDraft = {
  key: "terms",
  title: "Terms of use",
  path: "/terms",
  version: WEBSITE_POLICY_DRAFT_VERSION,
  updatedAt: WEBSITE_POLICY_DRAFT_UPDATED_AT,
  status: "review",
  ownerApproval: "required",
  publication: "unpublished",
  intro:
    "These draft terms explain how the D Sams website and ordering service are intended to work. They are ready for owner review and are not yet in force.",
  body: `These terms of use are a draft prepared for owner review. They are not yet approved and do not create a contract of sale.

Who these terms cover

These terms apply to visitors and customers of https://dsamsovenandtable.com, operated for D Sams Oven & Table at Court Area Okposi, Ohaozara LGA, Ebonyi State. Contact ${CONTACT}

The website presents a bakery, restaurant, bread shop, cakes, pastries, drinks, celebration cakes and catering or custom-order enquiries.

Current position

Online ordering is not open. The customer catalogue is not published for ordering. Payment is not taken on this website. No card, transfer, or other online payment is collected at checkout. Customer accounts are not available. Orders are placed as a guest when ordering opens.

Using the website

Please use the website only for genuine browsing, enquiries, applications, and orders. Do not interfere with the website, submit someone else’s details, or use the service for a false or abusive order.

A person placing an order should be able to be contacted on the phone number and email given, and should provide accurate collection or delivery details.

Products, photographs and availability

Product names, descriptions, photographs, options, prices and availability are shown only after they are approved and published. Photographs may be illustrative. A product may become unavailable even after it has been listed.

BOMI currently holds 35 active catalogue products prepared for this storefront, including restaurant dishes, bread, cakes, pastries, drinks and bundles. Those products are not yet offered for public ordering.

Prices and charges

Prices are in Nigerian naira. The price shown for a published item is the item price. Any collection or delivery charge is shown separately before the order is submitted.

Delivery zones have been prepared in BOMI, including Afikpo, Okposi, Onicha, Uburu and Ugwulangwu, with a saved fee of ₦2,000, a minimum order of ₦5,000 and a lead time of 75 minutes. Most of those zones do not yet have coverage areas or delivery slots, so customer delivery is not yet available. Collection points have been saved at the Okposi address. Final customer charges are those published at checkout when ordering opens.

This draft does not add VAT, a service charge, or a packaging fee. If any such charge will apply, the owner must confirm it before publication.

Catalogue orders

A catalogue order is an order for listed products with listed options. When ordering opens, the customer reviews the cart, chooses collection or delivery if those options are available, enters guest details, confirms the privacy notice, and submits the order.

Submitting an order is a request. It is not accepted merely because the website shows a confirmation reference. D Sams accepts the order when the business confirms it. The current checkout message states that the business will confirm timing after the order is received. Payment is not taken on the website, and an order is not treated as paid online.

If an item is unavailable after an order is submitted, D Sams will contact the customer. A substitute will be offered only with the customer’s agreement. If no suitable substitute is agreed, that item will be removed from the order.

D Sams may refuse or cancel an order if the details are incomplete, the item cannot be supplied, or the requested collection or delivery cannot be made.

Custom cakes, celebrations and catering

Custom cakes, celebration cakes made to a brief, bulk bread, events and catering are bespoke work. An enquiry is a request for discussion. It is not a booking.

A bespoke order is confirmed only when D Sams confirms the date, specification, price and any deposit or payment arrangement in writing, including by email or another written message. Website enquiry forms send your message to D Sams for review; you also receive a reference number on screen. You can still call or email using the published contact details.

Deposits, production scheduling and design approval for bespoke work are commercial rules that still need owner confirmation. They are proposed in the refunds draft and in the owner decision register. They are not in force until approved.

Collection and delivery

Collection is from a published collection point. The customer should collect during the confirmed time and check the order at collection.

Delivery is offered only to a published coverage area, on a published slot, and above any published minimum order. The customer must give a complete address, a reachable phone number, and any access notes. If the customer or recipient is unavailable, D Sams will try to contact them. Further waiting, return, or redelivery rules still need owner confirmation.

Opening hours currently shown on the website are 8:00am to 11:00pm.

Customer responsibilities

Please check the cart, fulfilment choice, address, phone number and notes before submitting. Please tell D Sams promptly if an order is missing, incorrect, or unsatisfactory. Please raise a serious allergy with D Sams before ordering, using the allergens page and the published contact details.

Complaints

Contact D Sams on 070 483 11757 or hello@dsamsovenandtable.com with the order reference if one was issued, the date, and a short description of the problem. The refunds and cancellations draft explains the proposed remedies.

Website content

The D Sams name, logo, website text and photographs are used for this business. Visitors may view the website for personal use. They may not copy the website for a competing commercial purpose without permission. Some photographs are illustrative brand images and are labelled as such where required.

Governing law and disputes

These draft terms are prepared for a business operating in Ebonyi State, Nigeria. The owner and legal adviser still need to confirm the governing-law and dispute wording before publication. Until then, customers should first contact D Sams so the business can try to resolve the complaint.

Related pages

Privacy: https://dsamsovenandtable.com/privacy
Refunds and cancellations: https://dsamsovenandtable.com/refunds
Allergens and dietary guidance: https://dsamsovenandtable.com/allergens`,
};

export const REFUNDS_POLICY_DRAFT: WebsitePolicyDraft = {
  key: "returns",
  title: "Refunds and cancellations",
  path: "/refunds",
  version: WEBSITE_POLICY_DRAFT_VERSION,
  updatedAt: WEBSITE_POLICY_DRAFT_UPDATED_AT,
  status: "review",
  ownerApproval: "required",
  publication: "unpublished",
  intro:
    "This draft sets out proposed cancellation and remedy rules for restaurant, bakery, custom cake and catering orders. It is ready for owner review and is not yet in force.",
  body: `This refunds and cancellations policy is a draft prepared for owner review. It is not yet approved and is not in force.

The commercial cut-offs, deposit rules and remedies below are recommended proposals for the owner to accept or change. They are not current business rules.

How to contact D Sams

For any cancellation, missing item, incorrect item or quality concern, contact ${CONTACT} Include the name used on the order, the phone number, the date, and the order reference if one was issued. Photographs help where an item is damaged or incorrect, but a customer should still contact D Sams promptly if a photograph is not practical.

Current payment position

Payment is not taken on this website. Online card payment, automatic refunds and payment reversals are not operational. No payment provider is processing customer website payments. Cash, transfer or any other settlement method, if used later, will be confirmed by D Sams when ordering or a booking is arranged.

This draft does not promise a refund timetable, because no refund timetable has been confirmed.

A. Restaurant orders

Recommended proposal: a restaurant order may be cancelled or changed at no charge if D Sams has not started preparing it. Contact D Sams as soon as possible.

Recommended proposal: once preparation has started, the order is treated as committed. D Sams may still agree a change if the kitchen can do so, but is not obliged to cancel a meal that is already being prepared.

If an item is missing, incorrect, damaged, or not of the quality a customer reasonably expected, contact D Sams promptly and keep the item if it is safe to do so. Recommended remedies, after D Sams checks the report, are a replacement, a correction of the missing item, or a refund or credit for the affected item. The owner still needs to confirm which remedy is offered first.

B. Bakery and bread orders

Recommended proposal: a standard bread, pastry or bakery order may be cancelled or changed at no charge if preparation or packing has not started.

Recommended proposal: once the item has been prepared, baked for that order, or packed for collection or delivery, cancellation may be refused because the food is perishable.

If a bakery item is missing, incorrect, damaged, or defective, contact D Sams on the same day where possible. Recommended remedies are replacement of the affected item or a refund or credit for that item after the report is checked.

C. Custom cakes and celebration orders

A custom or celebration cake starts as an enquiry. It becomes a booking only when D Sams confirms the date, design or specification, price, and any payment arrangement in writing.

Recommended proposal: a deposit is required to hold a bespoke cake date. The deposit amount is not yet decided. A commonly used starting proposal is 50 percent of the confirmed price, with the balance due before collection or delivery. The owner must set the actual deposit rule.

Recommended proposal: the customer may change flavours, wording or decoration details until design approval. After design approval, a change may not be possible, or may change the price.

Recommended proposal: if the customer cancels more than 7 days before the confirmed date, amounts paid may be refunded less any costs already committed. If the customer cancels within 7 days, or after ingredients or production have been committed, the deposit may be retained. A date change may be offered if the kitchen can accommodate it.

If a confirmed cake cannot be supplied, is substantially different from the approved design, or is damaged in D Sams’ care before handover, D Sams will discuss a remake, a correction, or a refund of the affected amount.

D. Event catering

A catering enquiry is not a booking. A catering booking exists only after D Sams confirms the date, menu, guest numbers, price and any payment arrangement in writing.

Recommended proposal: guest numbers and menu changes should be requested at least 7 days before the event. Later changes depend on kitchen capacity and may change the price.

Recommended proposal: if the customer cancels more than 14 days before the event, amounts paid may be refunded less committed costs. Closer to the event, or after ingredients have been bought for that booking, a deposit or committed costs may be retained. The owner must confirm these periods.

If D Sams cannot provide the confirmed catering, the business will discuss an alternative date or a refund of amounts paid for the unsupplied service.

E. Payments and refunds

Because payment is not taken on the website, a website refund cannot currently be processed as an automatic card reversal.

If a customer has paid D Sams by a method the business later confirms, any agreed refund or credit will be handled by contacting D Sams. The method and timing will be confirmed case by case until a payment and refund arrangement is approved.

A customer who disputes an order or payment should contact D Sams first, using the details above, and keep any receipt or transfer evidence the business has provided.

Collection or delivery problems

If a collection or delivery order does not arrive as confirmed, or arrives incomplete, contact D Sams promptly. The proposed remedy is to complete the missing items, arrange a replacement, or refund or credit the affected amount after the report is checked.

Orders that are not yet open

Until the catalogue and storefront are published, this website is not accepting customer orders. This draft is for owner review so the rules can be approved before trading begins.`,
};

export const ALLERGENS_POLICY_DRAFT: WebsitePolicyDraft = {
  key: "allergens",
  title: "Allergens and dietary guidance",
  path: "/allergens",
  version: WEBSITE_POLICY_DRAFT_VERSION,
  updatedAt: WEBSITE_POLICY_DRAFT_UPDATED_AT,
  status: "review",
  ownerApproval: "required",
  publication: "unpublished",
  intro:
    "This draft explains the current limits of ingredient and allergen information at D Sams Oven & Table. It is a food-safety disclosure for owner review, not an approved allergen statement.",
  body: `This allergens and dietary guidance is a draft prepared for owner review. It is not yet approved. It is not a statement that any food is safe for a particular allergy.

Current information

D Sams Oven & Table prepares bakery, restaurant, cake and celebration food. The BOMI catalogue currently holds 35 active products prepared for this storefront. Those product records include names, descriptions, options, prices and availability. They do not include verified ingredient lists or allergen flags.

No product on this website is labelled with a verified allergen matrix. No product is described here as allergen-free, gluten-free, nut-free, dairy-free, egg-free, vegan, vegetarian, or halal.

Do not assume that a product is free from an allergen because the name, photograph, or description does not mention it. The absence of an allergen label does not mean the item is safe.

How to ask before ordering

If you have an allergy, intolerance, or dietary requirement, contact D Sams before ordering.

Phone 070 483 11757.

Email hello@dsamsovenandtable.com.

Address: Court Area Okposi, Ohaozara LGA, Ebonyi State.

Please name the product, the allergy or requirement, and whether the food is for collection, delivery, dining, or an event. Wait for a reply from D Sams before placing the order. A website order note is not a substitute for that confirmation.

Serious allergies

If you have a serious allergy, do not rely on this website alone. Ask D Sams to confirm ingredients and preparation with the kitchen before you order or eat. If D Sams cannot confirm the information you need, do not order that item.

Shared bakery and restaurant kitchen

Bakery, cake and restaurant food are prepared under one business. Kitchen management has not yet confirmed the cross-contact wording for this notice. Until that wording is approved, this draft does not claim that any allergen is kept separate, and it does not claim that cross-contact cannot occur.

Customers with allergies should assume that ingredients used in the bakery and kitchen may be present in the same premises, and should ask D Sams for confirmation.

Dietary claims

A dietary claim such as vegetarian, vegan, halal, gluten-free or nut-free will be shown only after D Sams has verified that claim for the specific product. No such claim is currently verified for publication.

What D Sams still needs before stronger statements can be made

Before this notice can list allergens by product, kitchen management needs to supply, for each product and option: the ingredient list; the allergens present; any allergen that may be present through cross-contact; whether the recipe or supplier can change; whether any dietary claim is verified; the kitchen’s confirmed cross-contact statement; and whether any dedicated preparation is offered, or whether it is not offered.

Until that information is supplied and approved, customers must ask D Sams before ordering if allergen information matters to them.

Changes

If verified ingredient or allergen information is later published, this page and the relevant product information will be updated. The current draft remains unpublished until the owner approves it.`,
};

export const WEBSITE_POLICY_DRAFTS: Record<WebsitePolicyDraft["key"], WebsitePolicyDraft> = {
  privacy: PRIVACY_POLICY_DRAFT,
  terms: TERMS_POLICY_DRAFT,
  returns: REFUNDS_POLICY_DRAFT,
  allergens: ALLERGENS_POLICY_DRAFT,
};
