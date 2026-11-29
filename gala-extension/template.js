export const subject = 'Be Part of “A Taste of Oscar Mayer” at our March 12 Gala';
const phone = '(312) 764-2524';

const template = `Dear {{Name of Business}},

I am writing to you as a member of the 2027 Auction Committee for Oscar Mayer Magnet School in Lincoln Park.

On March 12, 2027, we will host our largest annual fundraiser and Gala, “Oscar Night,” at Venue West. This year’s school-wide theme is “Dream without Limits,” and the evening brings together hundreds of our families, teachers, and neighbors in support of our 700+ students (Pre-K to 8th Grade).

This year, we are introducing “A Taste of Oscar Mayer,” a showcase of the restaurants that make our community special. We would love for {{Name of Business}} to be one of our featured restaurants.

What we’re asking:

We invite you to participate in one of two ways:

- Featured Food Tasting: Provide one or two small bites—a sampling of your menu—for gala guests. A full or partial donation of the food is welcome, and we are happy to talk through quantities and logistics that work for your kitchen.
- Silent Auction Gift Card or Live Auction Dining Experience: If providing food for the event isn't the right fit for your team this year, we would be thrilled to feature a gift card, chef’s table, or unique dining experience from {{Name of Business}} in our Live or Silent Auction.

What you’ll receive:

In recognition of your contribution, {{Name of Business}} will receive sponsorship recognition at the Friend to Partner level (https://www.friendsofmayer.org/general-sponsorship-info), depending on the value of your donation. This includes:

- Visibility: Direct exposure to hundreds of local families who prioritize supporting the businesses that support their school, with your restaurant featured by name at the event, in our auction catalog, and in our gala materials/communications. For details on recognition at each level, please see our Donor & Sponsorship Opportunities (https://www.friendsofmayer.org/gala-sponsorship-info).
- Neighborhood Reach: Whether through sampling your dishes at the gala or driving new and repeat diners to your tables via an auction package, it’s a great way to connect with an engaged, local audience.
- Community goodwill: Your contribution directly funds essential resources and enrichment for public school students, and shows our community that {{Name of Business}} is invested in its neighbors.

We would be honored to partner with you. If you’re interested in either option, I’d welcome the chance to chat by phone or stop by to discuss details. Please reach me at {{cc}} or call ${phone}.

Thank you for your consideration and for being part of our community.

Warm regards,

{{Responsible Person}}

Friends of Oscar Mayer`;

export function makeRequest(business, name, email) {
  const values = { 'Name of Business': business, 'Responsible Person': name, cc: email };
  return {
    name, email, phone, subject,
    message: template.replace(/\{\{([^}]+)\}\}/g, (_, key) => values[key]),
  };
}
