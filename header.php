<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <title><?php wp_title( '|', true, 'right' ); ?></title>
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?> data-blog-id="<?php echo esc_attr( $current_blog_id ); ?>">
    <header class="header">
        <div class="header__inner">
            <div class="container-wide">
               
            </div>
        </div>
    </header>