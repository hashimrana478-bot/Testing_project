@login
Feature: Login
  As a registered shopper
  I want to sign in to the store
  So that I can browse products and place orders

  Background:
    Given I am on the login page

  @smoke
  Scenario: Standard user logs in successfully
    When I log in as "standard_user" from the "excel" data source
    Then I should land on the products page

  Scenario Outline: Credentials are loaded from different data sources
    When I log in as "standard_user" from the "<source>" data source
    Then I should land on the products page

    Examples:
      | source   |
      | excel    |
      | database |

    @redis
    Examples:
      | source |
      | redis  |

  Scenario Outline: Invalid login attempts are rejected
    When I log in with username "<username>" and password "<password>"
    Then I should see the login error "<message>"

    Examples:
      | username        | password       | message                                                                     |
      | locked_out_user | secret_sauce   | Epic sadface: Sorry, this user has been locked out.                         |
      | standard_user   | wrong_password | Epic sadface: Username and password do not match any user in this service   |
      |                 | secret_sauce   | Epic sadface: Username is required                                          |
      | standard_user   |                | Epic sadface: Password is required                                          |

  Scenario: Locked out user from the database is rejected
    When I log in as "locked_out_user" from the "database" data source
    Then I should see the login error "Epic sadface: Sorry, this user has been locked out."

  Scenario: Protected page cannot be opened without logging in
    When I open the products page without logging in
    Then I should see the login error "Epic sadface: You can only access '/inventory.html' when you are logged in."

  Scenario: Logged in user can log out
    When I log in as "standard_user" from the "excel" data source
    And I log out
    Then I should be back on the login page
