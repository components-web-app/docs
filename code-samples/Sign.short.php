#[Silverback\Publishable]
#[ApiResource(mercure: true)]
#[ORM\Entity]
class Sign extends AbstractComponent
{
    …
    #[Assert\Length(max: 255)]
    public ?string $title = null;
    …
}
