<?php

get_header(); ?>


<?php
    $errorTitle   = get_field('error_title', 'option') ?: "Oops! This Page Can't Be Found.";
    $errorMessage = get_field('error_message', 'option') ?: "We're sorry, but the page you're looking for seems to have disappeared or never existed. But don't worry, we're here to help you find your way:";
    $errorLink    = get_field('error_link', 'option') ?: array('url' => home_url(), 'title' => 'Go to Homepage');
?>

<main id="site-content" role="main">
   <section class="page-not-found block">
        <div class="container inner">
            <div class="page-not-found--inner">
                <div class="page-not-found--content">
                    <h1 class="h2"><?php echo $errorTitle; ?></h1>
                    <div class="error-message"><?php echo $errorMessage; ?></div>
                    <?php echo generateButton($errorLink); ?>
                </div>
            </div>
        </div>
   </section>
</main>

<?php get_footer(); ?>
