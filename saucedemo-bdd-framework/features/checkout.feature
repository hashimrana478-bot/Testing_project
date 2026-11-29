@checkout
Feature: Checkout
  As a shopper with items in my cart
  I want to enter my details and place the order
  So that my purchase is confirmed

  Background:
    Given I am logged in as "standard_user"
    And I add these products to the cart:
      | product               |
      | Sauce Labs Backpack   |
      | Sauce Labs Bike Light |
    And I open the cart
    And I proceed to checkout

  @smoke
  Scenario Outline: Order is placed using customer details from <source>
    When I enter the "<customer>" customer details from the "<source>" data source
    And I continue to the order overview
    And I finish the order
    Then the order should be confirmed

    Examples:
      | source   | customer              |
      | excel    | standard_shopper      |
      | database | international_shopper |

    @redis
    Examples:
      | source | customer         |
      | redis  | standard_shopper |

  Scenario: Order overview totals add up
    When I enter the "standard_shopper" customer details from the "excel" data source
    And I continue to the order overview
    Then the order item total should equal the sum of the cart prices
    And the order total should be the item total plus tax

  Scenario Outline: Checkout form validates required fields
    When I enter the customer details "<first name>", "<last name>" and "<postal code>"
    And I continue to the order overview
    Then I should see the checkout error "<error>"

    Examples:
      | first name | last name | postal code | error                            |
      |            | Khan      | 38000       | Error: First Name is required    |
      | Ayesha     |           | 38000       | Error: Last Name is required     |
      | Ayesha     | Khan      |             | Error: Postal Code is required   |
