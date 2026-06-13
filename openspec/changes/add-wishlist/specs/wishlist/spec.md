## ADDED Requirements

### Requirement: Save and unsave products

The system SHALL let an authenticated shopper save any product to a wishlist
and unsave it again, from both the catalogue card and the product detail page.
The toggle control SHALL expose its current state so it is unambiguous whether a
product is saved.

#### Scenario: Save a product from the catalogue

- **WHEN** the shopper activates the wishlist toggle on a product card that is
  not yet saved
- **THEN** the product becomes saved
- **AND** the toggle reflects the saved (pressed) state

#### Scenario: Unsave a previously saved product

- **WHEN** the shopper activates the wishlist toggle on a product that is
  already saved
- **THEN** the product is removed from the wishlist
- **AND** the toggle reflects the unsaved (not pressed) state

#### Scenario: Saving from the product detail page

- **WHEN** the shopper activates the wishlist toggle on a product detail page
- **THEN** that product becomes saved with the same effect as saving from the card

#### Scenario: Toggling the heart does not navigate away

- **WHEN** the shopper activates the wishlist toggle on a product card
- **THEN** the wishlist state changes
- **AND** the browser remains on the catalogue (it does NOT navigate to the
  product detail page)

### Requirement: Saved-count badge

The system SHALL display the number of saved products in the header. The badge
SHALL update immediately when products are saved or unsaved, and SHALL be hidden
when the wishlist is empty.

#### Scenario: Badge reflects the saved count

- **WHEN** the shopper has two products saved
- **THEN** the header wishlist badge reads "2"

#### Scenario: Badge hidden when the wishlist is empty

- **WHEN** the shopper has no products saved
- **THEN** no wishlist badge is shown in the header

### Requirement: Wishlist page

The system SHALL provide a protected `/wishlist` page that lists every saved
product. Each entry SHALL offer a control to remove it from the wishlist and a
control to add it to the cart. When the wishlist is empty the page SHALL show an
empty-state message instead of a list.

#### Scenario: The wishlist page lists saved products

- **WHEN** the shopper opens `/wishlist` with two products saved
- **THEN** the page lists exactly those two products, each identified by product id

#### Scenario: Remove a product from the wishlist page

- **WHEN** the shopper removes one product from the wishlist page
- **THEN** that product no longer appears in the list
- **AND** the header badge count decreases by one

#### Scenario: Add a wishlisted product to the cart

- **WHEN** the shopper activates "Add to cart" for an entry on the wishlist page
- **THEN** the product is added to the cart
- **AND** the header cart badge count increases accordingly

#### Scenario: Empty wishlist shows a message

- **WHEN** the shopper opens `/wishlist` with nothing saved
- **THEN** the page shows an empty-state message and no product entries

### Requirement: Wishlist persistence

The system SHALL persist the wishlist on the device so saved products survive a
page reload within the same browser.

#### Scenario: Saved products survive a reload

- **WHEN** the shopper saves a product and then reloads the page
- **THEN** the product is still saved
- **AND** the header badge still reflects the saved count

### Requirement: Out-of-stock products are savable

The system SHALL allow out-of-stock products to be saved to the wishlist, since
remembering an unavailable product is a primary reason to use a wishlist.

#### Scenario: Save an out-of-stock product

- **WHEN** the shopper activates the wishlist toggle on an out-of-stock product
- **THEN** the product becomes saved
- **AND** the saved-count badge increases by one
