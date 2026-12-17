<?php
// The Sign's data: one text column, saved by the API

namespace App\Entity\Component;

use ApiPlatform\Metadata\ApiResource;
use Doctrine\ORM\Mapping as ORM;
use Cwa\ApiBundle\Annotation as Cwa;
use Cwa\ApiBundle\Entity\Core\AbstractComponent;
use Cwa\ApiBundle\Entity\Utility\PublishableTrait;

#[Cwa\Publishable]
#[ApiResource(mercure: true)]
#[ORM\Entity]
class Sign extends AbstractComponent
{
    use PublishableTrait;

    #[ORM\Column(type: 'text', nullable: true)]
    public ?string $text = null;
}
